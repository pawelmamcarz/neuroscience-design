import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { fixture } from './fixture.mjs'
import { createServer } from 'node:http'
import { cases, audit, probe, delay, settle, faultStatus } from '../scripts/audit-flow.mjs'
import { render } from '../scripts/report.mjs'
import config from './flow.json' with {type:'json'}
import multistep from './flow-multistep.json' with {type:'json'}
import recovery from './flow-recovery.json' with {type:'json'}
import outside from './flow-method.json' with {type:'json'}

const declared = ['back', 'interrupt', 'retry', 'resend', 'load', 'enter', 'live']
const added = declared.slice(2)
// Shorter than the runner's default, so checks that wait for something absent end sooner.
// One second was too short where the browser paused rendering before a click.
const QUICK = 3000

test('save flow with simulated writes', async t => {
  const server = fixture().listen(0,'127.0.0.1')
  t.after(() => server.close())
  await once(server,'listening')
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const url = 'http://127.0.0.1:' + server.address().port
  for (const scenario of cases) await t.test(scenario, async () => {
    const result = await audit(browser,{...config,url},scenario)
    if (declared.includes(scenario)) {
      assert.equal(result.passed,null)
      assert.ok(result.untested)
      assert.equal(result.attempts,0)
      return
    }
    assert.equal(result.passed, true, JSON.stringify(result))
    if (scenario === 'lost') assert.equal(result.reconciled,true)
    if (scenario === 'keyboard') assert.deepEqual(result.focusOrder.map(f => f.id),['save'])
    if (scenario === 'mobile') {
      assert.equal(result.targets.length,1)
      assert.equal(result.targets[0].viewport.width,360)
      assert.equal(result.targets[0].covered,false)
    }
    if (scenario === 'nocolor') assert.equal(result.emulated,true)
    assert.equal(result.scanned,true)
    assert.deepEqual(result.violations,[])
  })
  await t.test('detects duplicate writes',async () => {
    const result = await audit(browser,{...config,url:url+'/broken'},'double')
    assert.equal(result.writes,2)
    assert.equal(result.passed,false)
  })
})

test('multi-step flow with simulated writes', async t => {
  const server = fixture().listen(0,'127.0.0.1')
  t.after(() => server.close())
  await once(server,'listening')
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  const flow = {...multistep, url:origin + '/wizard'}
  const variant = name => ({...flow, url:flow.url + '/' + name, timeout:QUICK})
  for (const scenario of cases) await t.test(scenario, async () => {
    const result = await audit(browser,flow,scenario)
    if (added.includes(scenario)) {
      assert.equal(result.passed,null)
      assert.ok(result.untested)
      assert.equal(result.attempts,0)
      return
    }
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.equal(result.attempts,1)
    assert.equal(result.writes, scenario === 'reject' ? 0 : 1)
    assert.deepEqual(result.states.slice(0,3).map(s => s.text),['Ready','Step 2 of 3','Step 3 of 3'])
    if (scenario === 'lost') assert.equal(result.reconciled,true)
    if (scenario === 'back') assert.equal(result.preserved,true)
    if (scenario === 'interrupt') assert.equal(result.restored,true)
    if (scenario === 'keyboard')
      assert.deepEqual(result.focusOrder.map(f => f.id),['name','next1','qty','next2','save'])
    if (scenario === 'mobile') {
      assert.deepEqual(result.targets.map(t => t.selector),['#next1','#next2','#save'])
      assert.ok(result.targets.every(t => t.inViewport && t.covered === false && !t.belowMinimum))
    }
    assert.deepEqual(result.violations,[])
  })
  await t.test('a field filled twice is checked against its latest value', async () => {
    const corrected = {...flow, steps:[
      {fill:{'#name':'Ada Exmaple'}, action:'#name', status:'#step', expected:'Step 1 of 3'}, ...flow.steps]}
    for (const scenario of ['back','interrupt']) {
      const result = await audit(browser,corrected,scenario)
      assert.equal(result.passed, true, JSON.stringify(result))
      assert.equal(result[scenario === 'back' ? 'preserved' : 'restored'], true)
      assert.equal(result.writes, 1)
    }
    const dropped = await audit(browser,{...corrected, url:flow.url + '/valueless', timeout:QUICK},'interrupt')
    assert.equal(dropped.restored, false)
  })
  await t.test('back fails when step and values live in memory only', async () => {
    const result = await audit(browser,variant('forgetful'),'back')
    assert.equal(result.preserved,false)
    assert.equal(result.passed,false)
    assert.equal(result.attempts,0)
  })
  await t.test('interrupt fails when reload drops the draft', async () => {
    const result = await audit(browser,variant('forgetful'),'interrupt')
    assert.equal(result.restored,false)
    assert.equal(result.passed,false)
    assert.equal(result.writes,0)
  })
  await t.test('interrupt fails when reload keeps the step but drops values', async () => {
    const result = await audit(browser,variant('valueless'),'interrupt')
    assert.equal(result.states.at(-1).text,'Step 3 of 3')
    assert.equal(result.restored,false)
    assert.equal(result.passed,false)
    assert.equal(result.writes,0)
    const stepOnly = {...variant('valueless'), interrupt:{...flow.interrupt, values:false}}
    const relaxed = await audit(browser,stepOnly,'interrupt')
    assert.equal(relaxed.restored,true)
    assert.equal(relaxed.passed, true, JSON.stringify(relaxed))
  })
  await t.test('forgetful variant still passes the uninterrupted path', async () => {
    const result = await audit(browser,variant('forgetful'),'normal')
    assert.equal(result.passed, true, JSON.stringify(result))
  })
  await t.test('mobile fails when the action is covered', async () => {
    const result = await audit(browser,variant('covered'),'mobile')
    assert.equal(result.targets[0].covered,true)
    assert.match(result.failure,/covered/)
    assert.equal(result.passed,false)
    assert.equal(result.attempts,0)
    assert.equal((await audit(browser,variant('covered'),'normal')).passed,true)
  })
  await t.test('mobile fails on crowded undersized targets', async () => {
    const result = await audit(browser,variant('small'),'mobile')
    const target = result.targets.at(-1)
    assert.deepEqual([target.width,target.height,target.belowMinimum,target.spacing],[16,16,true,false])
    assert.equal(result.writes,1)
    assert.match(result.failure,/24 by 24/)
    assert.equal(result.passed,false)
  })
  await t.test('nocolor fails when success is conveyed by color only', async () => {
    const result = await audit(browser,variant('coloronly'),'nocolor')
    assert.equal(result.emulated,true)
    assert.equal(result.writes,1)
    assert.equal(result.states.at(-1).text.trim(),'')
    assert.match(result.failure,/Terminal status text/)
    assert.equal(result.passed,false)
  })
  await t.test('wrong step text fails before any write', async () => {
    const steps = [{...flow.steps[0], expected:'Step 9 of 3'}, flow.steps[1]]
    const result = await audit(browser,{...flow,steps,timeout:QUICK},'normal')
    assert.match(result.failure,/Step 1/)
    assert.equal(result.attempts,0)
    assert.equal(result.passed,false)
  })
  await t.test('rejects remote pages, cross-origin endpoints and malformed steps', async () => {
    await assert.rejects(audit(browser,{...flow,url:'https://example.com/'},'normal'),/loopback/)
    await assert.rejects(audit(browser,{...flow,endpoint:'http://localhost:1/save'},'normal'),/same-origin/)
    await assert.rejects(audit(browser,{...flow,url:'http://127.0.0.1.example.com/'},'normal'),/loopback/)
    await assert.rejects(audit(browser,{...flow,steps:[{action:'#next1'}]},'normal'),/Each step/)
    await assert.rejects(audit(browser,{...flow,steps:[{...flow.steps[0],fill:['x']}]},'normal'),/Each step/)
    await assert.rejects(audit(browser,{...flow,steps:[{...flow.steps[0],status:1}]},'normal'),/Each step/)
  })
})

// Loopback server for one-off pages. A route is HTML, or [status, headers, body].
const serve = async (t, routes) => {
  const hits = []
  const server = createServer((req,res) => {
    hits.push(req.method + ' ' + req.url)
    const route = routes[req.url]
    if (req.method !== 'GET' || route === undefined) return res.writeHead(404).end()
    if (typeof route === 'string') return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(route)
    res.writeHead(route[0],route[1]).end(route[2])
  }).listen(0,'127.0.0.1')
  t.after(() => server.close())
  await once(server,'listening')
  return {origin:'http://127.0.0.1:' + server.address().port, hits}
}
const html = (body, script = '') => `<!doctype html><html lang="en"><title>Runner test</title>
  <main><h1>Runner test</h1>${body}<button id="save">Save</button><p role="status" id="status">Ready</p></main>
  <script>
  const message = document.querySelector('#status')
  document.querySelector('#save').onclick = async event => {
    event.target.disabled = true
    message.textContent = 'Saving…'
    try { message.textContent = (await fetch('/save',{method:'POST'})).ok ? 'Saved' : 'Rejected. Correct input.' }
    catch { message.textContent = 'Outcome unknown. Check status.' }
  }
  ${script}
  </script></html>`
const picture = [200, {'Content-Type':'image/svg+xml'}, '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>']
const to = location => [302, {Location:location}, '']

test('runner guards', async t => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const base = {endpoint:config.endpoint, action:config.action, status:config.status, expected:config.expected, timeout:2000}

  await t.test('off-origin redirect is not reached and counts as blocked', async t => {
    const other = await serve(t, {'/landing':'<p>Other origin</p>', '/pic':picture})
    const local = await serve(t, {
      '/image':html('<img src="/hop" alt="">'), '/hop':to('/hop2'), '/hop2':to(other.origin + '/pic'),
      '/moved':to(other.origin + '/landing')})
    const image = await audit(browser,{...base,url:local.origin + '/image'},'normal')
    assert.ok(local.hits.includes('GET /hop2'))
    assert.deepEqual(other.hits,[])
    assert.equal(image.blocked,1)
    assert.match(image.failure,/Blocked 1 request /)
    assert.equal(image.passed,false)
    // A navigation that leaves the origin never loads, so the audit errors instead of passing.
    await assert.rejects(audit(browser,{...base,url:local.origin + '/moved'},'normal'))
    assert.deepEqual(other.hits,[])
    // A step that navigates off-origin is reported as the block, not as a missing status element.
    const steps = [{action:'#go', expected:'Two', status:'#step'}]
    const stepped = await serve(t, {'/':html('<a id="go" href="/leave">Next</a><p id="step">One</p>'),
      '/leave':to(other.origin + '/landing')})
    const left = await audit(browser,{...base,url:stepped.origin + '/',steps},'normal')
    assert.match(left.failure,/^Blocked 1 request /)
    assert.deepEqual([left.attempts,left.blocked,left.passed],[0,1,false])
    assert.deepEqual(other.hits,[])
  })
  await t.test('same-origin redirects still load', async t => {
    const local = await serve(t, {'/start':to('/middle'), '/middle':to('/page'),
      '/page':html('<img src="/hop" alt="">'), '/hop':to('/pic'), '/pic':picture})
    const result = await audit(browser,{...base,url:local.origin + '/start'},'normal')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.equal(result.blocked,0)
    assert.ok(local.hits.includes('GET /page') && local.hits.includes('GET /pic'))
    assert.equal(result.scanned,true)
  })
  await t.test('slow and double pass with a timeout below the response delay', async t => {
    const server = fixture().listen(0,'127.0.0.1')
    t.after(() => server.close())
    await once(server,'listening')
    for (const [scenario, timeout] of [['slow',800],['double',800],['slow',100],['double',100]]) {
      assert.ok(timeout < delay)
      const result = await audit(browser,{...config,url:'http://127.0.0.1:' + server.address().port,timeout},scenario)
      assert.equal(result.passed, true, JSON.stringify(result))
      assert.deepEqual([result.attempts,result.writes],[1,1])
      assert.deepEqual(result.states.map(s => s.text),['Ready','Saving…','Saved'])
    }
  })
  await t.test('empty fill clears a pre-filled field in every input mode', async t => {
    const local = await serve(t, {'/':html(
      '<label for="n">Name</label><input id="n" value="old"><button id="go" type="button">Next</button><p id="step">One</p>',
      "document.querySelector('#go').onclick = () => document.querySelector('#step').textContent = 'Two:' + document.querySelector('#n').value")})
    const flow = {...base, url:local.origin + '/', steps:[{fill:{'#n':''}, action:'#go', expected:'Two:', status:'#step'}]}
    for (const scenario of ['normal','keyboard','mobile']) {
      const result = await audit(browser,flow,scenario)
      assert.equal(result.states[1].text,'Two:',scenario)
      assert.equal(result.passed, true, JSON.stringify(result))
    }
  })
  await t.test('a step that writes to the endpoint is blocked and named', async t => {
    const local = await serve(t, {'/':html('<button id="pre" type="button">Next</button><p id="step">One</p>',
      "document.querySelector('#pre').onclick = async () => { await fetch('/save',{method:'POST'}).catch(() => {});"
      + " document.querySelector('#step').textContent = 'Two' }")})
    const steps = [{action:'#pre', expected:'Two', status:'#step'}]
    const result = await audit(browser,{...base,url:local.origin + '/',steps},'normal')
    assert.equal(result.failure,'Step 1 wrote before commit')
    assert.deepEqual([result.attempts,result.writes,result.blocked],[0,0,1])
    assert.equal(result.passed,false)
    assert.ok(!local.hits.some(hit => hit.startsWith('POST')))
  })
  await t.test('a status selector that is not unique fails with a reason', async t => {
    const local = await serve(t, {'/':html('<p class="s">Ready</p><p class="s">Ready</p>')})
    const twice = await audit(browser,{...base,url:local.origin + '/',status:'.s'},'normal')
    assert.match(twice.failure,/exactly one element, matched 2: \.s/)
    assert.deepEqual([twice.attempts,twice.passed],[0,false])
    const none = await audit(browser,{...base,url:local.origin + '/',status:'#absent'},'normal')
    assert.match(none.failure,/exactly one element, matched 0: #absent/)
    assert.equal(none.passed,false)
  })
  await t.test('every failed result carries a reason', async t => {
    const server = fixture().listen(0,'127.0.0.1')
    t.after(() => server.close())
    await once(server,'listening')
    const double = await audit(browser,{...config,url:'http://127.0.0.1:' + server.address().port + '/broken'},'double')
    assert.equal(double.failure,'Expected 1 POST to the endpoint, counted 2')
    const local = await serve(t, {'/':html('', "fetch('/extra',{method:'PUT'}).catch(() => {})")})
    const extra = await audit(browser,{...base,url:local.origin + '/'},'normal')
    assert.match(extra.failure,/Blocked 1 request /)
    assert.equal(extra.passed,false)
  })
  await t.test('a short flow timeout does not cut the page load', async t => {
    // The document arrives after 400 ms. The flow's 100 ms governs status texts and actions, not the load.
    const page = html('')
    const server = createServer((req,res) => setTimeout(() =>
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page), 400)).listen(0,'127.0.0.1')
    t.after(() => { server.closeAllConnections(); server.close() })
    await once(server,'listening')
    const result = await audit(browser,{...base,url:'http://127.0.0.1:' + server.address().port + '/',timeout:100},'normal')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.deepEqual(result.states.map(s => s.text),['Ready','Saved'])
  })
  await t.test('probe reads the page once and activates nothing', async t => {
    const requests = []
    const server = fixture().on('request', req => requests.push(req.method + ' ' + req.url)).listen(0,'127.0.0.1')
    t.after(() => server.close())
    await once(server,'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    assert.deepEqual(await probe(browser,{...config,url:origin + '/'}),
      {status:1, action:1, refused:[], loaded:true, redirected:false})
    const {method, ignore, ...plain} = {...outside, url:origin + '/outside'}
    assert.deepEqual((await probe(browser,{...plain,method})).refused,['https://cdn.example.invalid','https://stats.example.invalid'])
    assert.deepEqual(await probe(browser,{...plain,method,ignore}),
      {status:1, action:1, refused:[], loaded:true, redirected:false})
    // With steps the action belongs to a later step and is not on the first page, so it is not counted.
    const wizard = await probe(browser,{...multistep,url:origin + '/wizard'})
    assert.deepEqual([wizard.status,wizard.action,wizard.loaded],[1,null,true])
    // One GET per probe for the document, and no write. The wizard also asks for its list, which may be cut short.
    assert.deepEqual(requests.filter(hit => hit !== 'GET /recent'),['GET /','GET /outside','GET /outside','GET /wizard'])
  })
  await t.test('probe counts what the scenarios count', async t => {
    const bare = (body, script = '') => '<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>'
      + body + '</main><script>' + script + '</script></html>'
    const button = '<button id="save">Save</button>', status = '<p role="status" id="status">Ready</p>'
    const other = await serve(t, {'/landing':'<p>Other origin</p>'})
    const local = await serve(t, {'/nostatus':bare(button), '/twostatus':bare(button + '<p class="s">A</p><p class="s">B</p>'),
      '/noaction':bare(status), '/twoactions':bare(status + '<button class="go">One</button><button class="go">Two</button>'),
      '/late':bare(status, "setTimeout(() => document.querySelector('main').insertAdjacentHTML('beforeend','" + button + "'), 300)"),
      '/moved':to(other.origin + '/landing')})
    const at = (path, more) => probe(browser,{...base,url:local.origin + path,timeout:QUICK,...more})
    assert.equal((await at('/nostatus')).status,0)
    assert.equal((await at('/twostatus',{status:'.s'})).status,2)
    // The action is waited for as long as a scenario waits, so its absence takes the whole timeout.
    const started = Date.now()
    assert.deepEqual(await at('/noaction',{timeout:600}),{status:1, action:0, refused:[], loaded:true, redirected:false})
    assert.ok(Date.now() - started >= 600)
    assert.equal((await at('/twoactions',{action:'.go',timeout:600})).action,2)
    // The status is read once, like the first capture of a scenario. The action may still arrive.
    assert.deepEqual(await at('/late'),{status:1, action:1, refused:[], loaded:true, redirected:false})
    assert.equal((await at('/noaction',{status:'p[',timeout:600})).status,null)
    assert.equal((await at('/nostatus',{action:'#save >'})).action,null)
    // A page that leaves its origin does not load. Nothing is counted on a document that is not there.
    const moved = await at('/moved')
    assert.equal(typeof moved.loaded,'string')
    assert.ok(!moved.loaded.includes('\n'))
    assert.deepEqual([moved.redirected,moved.status,moved.action],[true,null,null])
    assert.deepEqual(moved.refused,[other.origin])
    assert.deepEqual(other.hits,[])
    assert.ok(!local.hits.some(hit => !hit.startsWith('GET ')))
  })
  await t.test('a failed text check records what was expected', async t => {
    const server = fixture().listen(0,'127.0.0.1')
    t.after(() => server.close())
    await once(server,'listening')
    const url = 'http://127.0.0.1:' + server.address().port + '/'
    const flow = {...config,url,timeout:400}
    const wrong = await audit(browser,{...flow,expected:{...config.expected,normal:'Done'}},'normal')
    assert.equal(wrong.failure,'Terminal status text not shown')
    assert.deepEqual(wrong.missed,{label:'final', expected:'Done'})
    assert.equal(wrong.states.find(s => s.label === 'final').text,'Saved')
    assert.ok(!Object.hasOwn(await audit(browser,flow,'normal'),'missed'))
    const pending = await audit(browser,{...flow,expected:{...config.expected,pending:'Sending'}},'slow')
    assert.equal(pending.failure,'Pending status text not shown')
    assert.deepEqual(pending.missed,{label:'pending', expected:'Sending'})
    // A pending text that is right and hidden keeps the reason and has no two texts to compare.
    const local = await serve(t, {'/':html('', "document.querySelector('#save').addEventListener('click', () => { message.hidden = true;"
      + " setTimeout(() => message.hidden = false, 500) })")})
    const hidden = await audit(browser,{...base,url:local.origin + '/',timeout:400},'slow')
    assert.equal(hidden.failure,'Pending status text not shown')
    assert.ok(!Object.hasOwn(hidden,'missed'))
    const rejected = await audit(browser,{...flow,retry:{},expected:{...config.expected,reject:'No'}},'retry')
    assert.equal(rejected.failure,'Rejection text not shown')
    assert.deepEqual(rejected.missed,{label:'rejected', expected:'No'})
    const step = await audit(browser,{...multistep,url:url + 'wizard',timeout:400,
      steps:[{...multistep.steps[0],expected:'Step 9 of 3'},...multistep.steps.slice(1)]},'normal')
    assert.equal(step.failure,'Step 1 did not reach expected status')
    assert.deepEqual(step.missed,{label:'step-1', expected:'Step 9 of 3'})
    // Another first reason keeps the result as it was: the text was not the cause.
    const double = await audit(browser,{...config,url:url + 'broken'},'double')
    assert.equal(double.failure,'Expected 1 POST to the endpoint, counted 2')
    assert.ok(!Object.hasOwn(double,'missed'))
  })
  await t.test('a status element that is gone at the pending read keeps the reason that names the selector', async t => {
    // A form that posts and loads a new page: the answer of the runner takes the place of the page.
    const posting = `<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>
      <form method="post" action="/save"><button id="save">Save</button></form><p role="status" id="status">Ready</p></main></html>`
    // A page that takes its status element away at the click, before the pending text is read.
    const local = await serve(t, {'/form':posting, '/gone':html('', "document.querySelector('#save').addEventListener('click', () => message.remove())")})
    // The wait is longer than the held answer, so the click on the posting form returns before the pending read.
    for (const [path, scenario] of [['/form','slow'], ['/form','normal'], ['/gone','slow'], ['/gone','double'], ['/gone','normal']]) {
      const result = await audit(browser,{...base,url:local.origin + path},scenario)
      assert.equal(result.passed, false, path + ' ' + scenario)
      assert.ok(!Object.hasOwn(result,'error'), path + ' ' + scenario)
      assert.equal(result.failure, 'Status selector must match exactly one element, matched 0: #status', path + ' ' + scenario)
      assert.ok(!Object.hasOwn(result,'missed'), path + ' ' + scenario)
    }
  })
  await t.test('an action that cannot be activated is named', async t => {
    const server = fixture().listen(0,'127.0.0.1')
    t.after(() => server.close())
    await once(server,'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    const flow = {...multistep,url:origin + '/wizard',timeout:400}
    await assert.rejects(audit(browser,{...flow,action:'#nope'},'normal'),{message:'Action "#nope" matches 0 elements'})
    await assert.rejects(audit(browser,{...flow,action:'button'},'normal'),
      {message:/^Action "button" matches \d+ elements, it must match exactly one$/})
    // One match that stays hidden: the count is right, so the wait is what is named.
    await assert.rejects(audit(browser,{...flow,action:'#again'},'normal'),
      {message:'Action "#again" could not be activated within 400 ms'})
    await assert.rejects(audit(browser,{...flow,steps:[{...flow.steps[0],fill:{'#qty':'2'}},...flow.steps.slice(1)]},'normal'),
      {message:'Field "#qty" could not be filled within 400 ms'})
    await assert.rejects(audit(browser,{...flow,action:'#nope'},'keyboard'),{message:'Action "#nope" matches 0 elements'})
  })
})

// One-off page with a send and a resend control. `send` is the fetch init expression.
const keyed = send => `<!doctype html><html lang="en"><title>Runner test</title>
  <main><h1>Runner test</h1><button id="save">Save</button>
  <button id="again" type="button" hidden>Send again</button><p role="status" id="status">Ready</p></main>
  <script>
  const one = id => document.querySelector('#' + id)
  const run = async () => {
    one('save').disabled = true
    one('again').hidden = true
    one('status').textContent = 'Saving…'
    try { one('status').textContent = (await fetch('/save',${send})).ok ? 'Saved' : 'Rejected. Correct input.' }
    catch { one('status').textContent = 'Outcome unknown. Check status.'; one('again').hidden = false }
  }
  one('save').onclick = run
  one('again').onclick = run
  </script></html>`

test('recovery checks', async t => {
  const server = fixture().listen(0,'127.0.0.1')
  t.after(() => server.close())
  await once(server,'listening')
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  const flow = {...recovery, url:origin + '/wizard'}
  const variant = name => ({...flow, url:flow.url + '/' + name, timeout:QUICK})
  const passes = async (config, ...scenarios) => {
    for (const scenario of scenarios) {
      const result = await audit(browser,config,scenario)
      assert.equal(result.passed, true, scenario + ' ' + JSON.stringify(result))
    }
  }
  const fails = (result, reason) => {
    assert.equal(result.failure, reason, JSON.stringify(result))
    assert.equal(result.passed, false)
  }

  for (const scenario of cases) await t.test(scenario + ' passes with every declaration', async () => {
    const result = await audit(browser,flow,scenario)
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.equal(result.failure, undefined)
    assert.equal(result.scanned,true)
    assert.deepEqual(result.violations,[])
    assert.equal(result.blocked,0)
    if (scenario === 'retry') {
      assert.deepEqual([result.attempts,result.writes,result.kept,result.usable],[2,1,true,true])
      assert.deepEqual(result.states.map(s => s.label),['initial','step-1','step-2','rejected','final'])
    }
    if (scenario === 'resend') {
      assert.deepEqual([result.attempts,result.writes,result.kept,result.usable],[2,1,true,true])
      assert.deepEqual(result.key,{in:'header', name:'Idempotency-Key', sent:[true,true], same:true, sameBody:null})
      assert.equal(result.reconciled,null)
    }
    if (scenario === 'load') {
      assert.deepEqual([result.attempts,result.writes,result.loads,result.retried],[0,0,3,true])
      assert.deepEqual(result.faults,['status 503','network'])
      assert.deepEqual(result.states.map(s => [s.label,s.text]),[['initial','Ready'],
        ['failed-status','Could not load recent orders.'],['failed-network','Could not load recent orders.'],
        ['reloaded','2 recent orders']])
    }
    if (scenario === 'enter') {
      assert.deepEqual([result.attempts,result.writes],[0,0])
      assert.deepEqual(result.entered,{field:'#qty', step:2, status:'Step 2 of 3'})
    }
    if (scenario === 'live') {
      assert.deepEqual([result.attempts,result.writes],[1,1])
      assert.deepEqual(result.live,{before:true, shown:true, role:'status', ariaLive:null, on:'self', persisted:true, stillLive:true})
    }
    // Evidence fields appear only on the scenario that produces them.
    const extra = {retry:['kept','usable'], resend:['kept','usable','key'], load:['loads','faults','retried'],
      enter:['entered'], live:['live']}
    for (const field of new Set(Object.values(extra).flat()))
      assert.equal(field in result, (extra[scenario] ?? []).includes(field), scenario + ' ' + field)
  })
  await t.test('retry passes on a flow without fields and leaves kept untested', async () => {
    const result = await audit(browser,{...config,url:origin + '/',retry:{}},'retry')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.deepEqual([result.attempts,result.writes,result.kept,result.usable],[2,1,null,true])
    const skipped = await audit(browser,{...flow,retry:{values:false}},'retry')
    assert.deepEqual([skipped.passed,skipped.kept],[true,null])
  })
  await t.test('retry and resend fail when a failed send wipes the fields', async () => {
    const rejected = await audit(browser,variant('wiping'),'retry')
    fails(rejected,'Rejected submit did not keep entered values')
    assert.deepEqual([rejected.attempts,rejected.writes,rejected.kept],[1,0,false])
    const lost = await audit(browser,variant('wiping'),'resend')
    fails(lost,'Lost response did not keep entered values')
    assert.deepEqual([lost.attempts,lost.kept],[1,false])
    // The wiped fields are not judged when the flow says they are cleared on purpose.
    await passes({...variant('wiping'),retry:{values:false}},'retry')
    await passes({...variant('wiping'),resend:{...flow.resend,values:false}},'resend')
    await passes(variant('wiping'),'normal','reject','lost')
  })
  await t.test('retry fails when the action stays disabled after a rejection', async () => {
    const result = await audit(browser,variant('stuck'),'retry')
    fails(result,'Retry action not usable after rejection: #save')
    assert.deepEqual([result.attempts,result.writes,result.usable,result.kept],[1,0,false,true])
    await passes(variant('stuck'),'normal','reject','lost')
  })
  await t.test('resend fails when the second attempt carries another key', async () => {
    const result = await audit(browser,variant('rekeyed'),'resend')
    fails(result,'Resend carried a different key than the first attempt')
    assert.deepEqual([result.attempts,result.writes],[2,2])
    assert.deepEqual(result.key,{in:'header', name:'Idempotency-Key', sent:[true,true], same:false, sameBody:null})
    await passes(variant('rekeyed'),'normal','reject','lost')
  })
  await t.test('resend fails when the declared key is not sent', async () => {
    const result = await audit(browser,variant('keyless'),'resend')
    fails(result,'Declared key missing from attempt 1: header Idempotency-Key')
    assert.equal(result.attempts,1)
    assert.deepEqual(result.key,{in:'header', name:'Idempotency-Key', sent:[false], same:null, sameBody:null})
    await passes(variant('keyless'),'normal','reject','lost')
  })
  await t.test('resend fails when the declared control is not usable', async () => {
    const result = await audit(browser,{...flow,timeout:QUICK,resend:{key:flow.resend.key}},'resend')
    fails(result,'Resend action not usable after a lost response: #save')
    assert.deepEqual([result.attempts,result.usable],[1,false])
  })
  await t.test('load fails when a failed load reads as the empty state', async () => {
    const result = await audit(browser,variant('hollow'),'load')
    fails(result,'Failed load shown as the empty state on HTTP 503')
    assert.deepEqual([result.loads,result.attempts,result.writes],[1,0,0])
    assert.deepEqual(result.faults,['status 503'])
    await passes(variant('hollow'),'normal')
  })
  await t.test('load fails when only HTTP errors are handled', async () => {
    const result = await audit(browser,variant('netblind'),'load')
    fails(result,'Load failure text not shown on a dropped connection')
    assert.equal(result.loads,2)
    await passes({...variant('netblind'),load:{...flow.load,faults:['status']}},'load')
    await passes(variant('netblind'),'normal')
  })
  await t.test('load fails when the retry control never appears', async () => {
    const result = await audit(browser,variant('deadend'),'load')
    fails(result,'Load retry action not usable: #reload')
    assert.equal(result.retried,false)
    await passes(variant('deadend'),'normal')
  })
  await t.test('load without a retry declaration leaves retried untested', async () => {
    const {retry, loaded, ...load} = flow.load
    const result = await audit(browser,{...flow,load},'load')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.deepEqual([result.retried,result.loads],[null,2])
  })
  await t.test('load is untested when the page never requests the endpoint', async () => {
    const result = await audit(browser,{...config,url:origin + '/',timeout:QUICK,
      load:{endpoint:'/recent', failed:'Could not load recent orders.'}},'load')
    assert.equal(result.passed,null)
    assert.equal(result.untested,'Page did not request the load endpoint')
    assert.deepEqual([result.loads,result.faults,result.failure],[0,[],undefined])
  })
  await t.test('enter fails when Enter in a field sends the write', async () => {
    const result = await audit(browser,variant('eager'),'enter')
    fails(result,'Enter in #qty wrote before commit')
    assert.deepEqual([result.attempts,result.writes,result.blocked],[0,0,1])
    await passes(variant('eager'),'normal','keyboard')
    const absent = await audit(browser,{...flow,enter:{field:'#absent'}},'enter')
    fails(absent,'Enter field must match exactly one element, matched 0: #absent')
    assert.equal(absent.entered.step,null)
    assert.ok(Number.isInteger(settle) && settle > 0)
  })
  await t.test('enter records a missing status after Enter without judging it', async () => {
    // Enter advances the step and unmounts the step text. Nothing is written, so nothing is wrong.
    const result = await audit(browser,variant('advancing'),'enter')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.equal(result.failure, undefined)
    assert.deepEqual([result.attempts,result.writes,result.blocked],[0,0,0])
    assert.deepEqual(result.entered,{field:'#qty', step:2, status:null})
    assert.deepEqual(result.states.at(-1),{label:'enter', text:null, visible:false})
    await passes(variant('advancing'),'normal','keyboard')
  })
  await t.test('live fails when the status has no live region before the commit', async () => {
    const result = await audit(browser,variant('mute'),'live')
    fails(result,'Status has no live region before the commit: #status')
    assert.deepEqual(result.live,{before:false, shown:null, role:null, ariaLive:null, on:null, persisted:null, stillLive:null})
    assert.equal(result.attempts,0)
    // axe does not report the missing role, so the normal scenario cannot catch it.
    const normal = await audit(browser,variant('mute'),'normal')
    assert.equal(normal.passed, true, JSON.stringify(normal))
    assert.deepEqual(normal.violations,[])
  })
  await t.test('live fails when the region is replaced together with the result', async () => {
    const result = await audit(browser,variant('swap'),'live')
    fails(result,'Result is not inside the live region present before the commit: #status')
    assert.deepEqual([result.live.before,result.live.persisted,result.attempts,result.writes],[true,false,1,1])
    await passes(variant('swap'),'normal')
  })
  await t.test('live fails when the region stops being a live region before the result', async () => {
    const result = await audit(browser,variant('demote'),'live')
    fails(result,'Live region present before the commit is no longer the live region of the status at the result: #status')
    // The same node still holds the result. Only its live region markup is gone.
    assert.deepEqual(result.live,{before:true, shown:true, role:'status', ariaLive:null, on:'self', persisted:true, stillLive:false})
    assert.deepEqual([result.attempts,result.writes],[1,1])
    await passes(variant('demote'),'normal')
  })
  await t.test('live accepts an ancestor region and respects aria-live off', async t => {
    const page = wrap => `<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>
      <button id="save">Save</button>${wrap}</main><script>
      document.querySelector('#save').onclick = async () => {
        const ok = (await fetch('/save',{method:'POST'})).ok
        document.querySelector('#box').innerHTML = '<span id="status">' + (ok ? 'Saved' : 'Rejected. Correct input.') + '</span>'
      }</script></html>`
    const local = await serve(t, {'/':page('<div id="box" aria-live="polite"><span id="status">Ready</span></div>'),
      '/off':page('<div role="status"><div id="box" aria-live="off"><span id="status">Ready</span></div></div>'),
      '/alert':page('<div id="box" role="alert"><span id="status">Ready</span></div>'),
      '/log':page('<div id="box" role="log"><span id="status">Ready</span></div>'),
      '/output':page('<output id="box"><span id="status">Ready</span></output>'),
      '/assertive':page('<div id="box" aria-live="assertive"><span id="status">Ready</span></div>')})
    const base = {...config, timeout:QUICK, live:true}
    const result = await audit(browser,{...base,url:local.origin + '/'},'live')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.deepEqual(result.live,{before:true, shown:true, role:null, ariaLive:'polite', on:'ancestor', persisted:true, stillLive:true})
    fails(await audit(browser,{...base,url:local.origin + '/off'},'live'),
      'Status has no live region before the commit: #status')
    for (const [path, role, ariaLive] of [['/alert','alert',null],['/log','log',null],['/output',null,null],['/assertive',null,'assertive']]) {
      const other = await audit(browser,{...base,url:local.origin + path},'live')
      assert.equal(other.passed, true, path + ' ' + JSON.stringify(other))
      assert.deepEqual(other.live,{before:true, shown:true, role, ariaLive, on:'ancestor', persisted:true, stillLive:true})
    }
  })
  await t.test('resend reads a body key and never stores its value', async t => {
    const secret = 'fixed-key-7f3'
    const json = "{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({attempt:'" + secret + "'})}"
    const local = await serve(t, {
      '/header':keyed("{method:'POST', headers:{'Idempotency-Key':'" + secret + "'}}"),
      '/json':keyed(json),
      '/form':keyed("{method:'POST', body:new URLSearchParams({attempt:'" + secret + "'})}"),
      '/multipart':keyed("(() => { const data = new FormData(); data.append('attempt','" + secret + "'); return {method:'POST', body:data} })()"),
      '/multipart-header':keyed("(() => { const data = new FormData(); data.append('attempt','k'); return {method:'POST', headers:{'X-Key':'k'}, body:data} })()"),
      '/empty':keyed("{method:'POST'}")})
    const base = {...config, timeout:QUICK, recovery:undefined}
    const body = {key:{body:'attempt'}, action:'#again'}
    const header = await audit(browser,{...base,url:local.origin + '/header',resend:{key:{header:'idempotency-key'},action:'#again'}},'resend')
    assert.equal(header.passed, true, JSON.stringify(header))
    assert.ok(!JSON.stringify(header).includes(secret))
    for (const path of ['/json','/form']) {
      const result = await audit(browser,{...base,url:local.origin + path,resend:body},'resend')
      assert.equal(result.passed, true, JSON.stringify(result))
      assert.deepEqual(result.key,{in:'body', name:'attempt', sent:[true,true], same:true, sameBody:true})
      assert.deepEqual([result.attempts,result.writes,result.kept],[2,1,null])
      assert.ok(!JSON.stringify(result).includes(secret))
    }
    const multipart = await audit(browser,{...base,url:local.origin + '/multipart',resend:body},'resend')
    assert.equal(multipart.passed, null, JSON.stringify(multipart))
    assert.equal(multipart.untested,'Request body not readable as JSON or form fields')
    assert.equal(multipart.failure,undefined)
    // An unreadable body is not a missing key.
    assert.deepEqual(multipart.key,{in:'body', name:'attempt', sent:[null,null], same:null, sameBody:null})
    // The multipart boundary differs per request, so equal fields never give equal bodies.
    const boundary = await audit(browser,{...base,url:local.origin + '/multipart-header',resend:{key:{header:'X-Key'},action:'#again'}},'resend')
    assert.equal(boundary.passed, true, JSON.stringify(boundary))
    assert.deepEqual([boundary.key.same,boundary.key.sameBody],[true,null])
    // A failure outranks the untested reason.
    const broken = await audit(browser,{...base,url:local.origin + '/multipart',resend:{...body,expected:'Sent twice'}},'resend')
    fails(broken,'Terminal status text not shown')
    assert.equal(broken.untested,undefined)
    const shown = render([multipart])
    assert.ok(shown.includes('resend action usable: yes') && !shown.includes('declared key sent') && !shown.includes('retry action'))
    fails(await audit(browser,{...base,url:local.origin + '/empty',resend:body},'resend'),
      'Declared key missing from attempt 1: body field attempt')
    const other = await audit(browser,{...base,url:local.origin + '/json',resend:{...body,expected:'Sent twice'}},'resend')
    fails(other,'Terminal status text not shown')
  })
  // One-off form with a filled field, a send, a second control and a control that does nothing.
  const form = ({init = "{method:'POST'}", lost = "one('again').hidden = false", rejected = "one('save').disabled = false", go = ''} = {}) =>
    `<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>
    <label for="n">Name</label><input id="n"><button id="go" type="button">Next</button><p id="step">One</p>
    <button id="save" type="button">Save</button><button id="again" type="button" hidden>Send again</button>
    <button id="noop" type="button">Help</button><p role="status" id="status">Ready</p></main><script>
    const one = id => document.querySelector('#' + id)
    let sends = 0
    one('go').onclick = () => { one('step').textContent = 'Two'; ${go} }
    const run = async () => {
      sends++
      one('save').disabled = true
      one('again').hidden = true
      one('status').textContent = 'Saving…'
      let ok
      try { ok = (await fetch('/save',${init})).ok }
      catch { one('status').textContent = 'Outcome unknown. Check status.'; ${lost}; return }
      one('status').textContent = ok ? 'Saved' : 'Rejected. Correct input.'
      if (!ok) { ${rejected} }
    }
    one('save').onclick = run
    one('again').onclick = run
    </script></html>`
  const plainFlow = {...config, recovery:undefined, timeout:QUICK}
  const fill = [{fill:{'#n':'Ada'}, action:'#go', status:'#step', expected:'Two'}]
  const keyHeader = "{method:'POST', headers:{'X-Key':'k1'}}"

  await t.test('retry uses the declared second control', async t => {
    const local = await serve(t, {'/':form({rejected:"one('again').hidden = false"})})
    const base = {...plainFlow, url:local.origin + '/'}
    const result = await audit(browser,{...base,retry:{action:'#again'}},'retry')
    assert.equal(result.passed, true, JSON.stringify(result))
    assert.deepEqual([result.attempts,result.writes,result.usable],[2,1,true])
    fails(await audit(browser,{...base,retry:{}},'retry'),'Retry action not usable after rejection: #save')
  })
  await t.test('retry and resend read the values again right before the second activation', async t => {
    const local = await serve(t, {
      '/retry':form({rejected:"setTimeout(() => { one('n').value = ''; one('save').disabled = false }, 100)"}),
      '/resend':form({init:keyHeader, lost:"setTimeout(() => { one('n').value = ''; one('again').hidden = false }, 100)"})})
    const resend = {key:{header:'X-Key'}, action:'#again'}
    const rejected = await audit(browser,{...plainFlow,url:local.origin + '/retry',steps:fill,retry:{}},'retry')
    fails(rejected,'Rejected submit did not keep entered values')
    assert.deepEqual([rejected.attempts,rejected.kept,rejected.usable],[1,false,null])
    const lost = await audit(browser,{...plainFlow,url:local.origin + '/resend',steps:fill,resend},'resend')
    fails(lost,'Lost response did not keep entered values')
    assert.deepEqual([lost.attempts,lost.kept],[1,false])
    await passes({...plainFlow,url:local.origin + '/resend',steps:fill,resend:{...resend,values:false}},'resend')
  })
  await t.test('retry and resend judge only the values still in the page at the first send', async t => {
    // The step unmounts its field, as a wizard that renders only the current step does.
    const go = "one('n')?.remove()"
    // Here the next step has a field of its own, which the failed send wipes.
    const more = go + "; if (!one('m')) one('step').insertAdjacentHTML('afterend','<input id=\"m\" aria-label=\"More\">')"
    const local = await serve(t, {'/':form({init:keyHeader, go}),
      '/more':form({init:keyHeader, go:more, rejected:"one('m').value = ''; one('save').disabled = false",
        lost:"one('m').value = ''; one('again').hidden = false"})})
    const both = {retry:{}, resend:{key:{header:'X-Key'}, action:'#again'}}
    const steps = [...fill, {fill:{'#m':'Hall'}, action:'#go', status:'#step', expected:'Two'}]
    for (const [scenario, reason] of [['retry','Rejected submit did not keep entered values'],
      ['resend','Lost response did not keep entered values']]) {
      const gone = await audit(browser,{...plainFlow,...both,url:local.origin + '/',steps:fill},scenario)
      assert.equal(gone.passed, true, JSON.stringify(gone))
      assert.deepEqual([gone.attempts,gone.writes,gone.kept],[2,1,null])
      const wiped = await audit(browser,{...plainFlow,...both,url:local.origin + '/more',steps},scenario)
      fails(wiped,reason)
      assert.equal(wiped.kept,false)
    }
  })
  await t.test('retry and resend fail when a second POST precedes the second activation', async t => {
    // The page sends again by itself, then shows a control that does nothing.
    const itself = `setTimeout(async () => { await fetch('/save',${keyHeader}); one('again').onclick = null
      one('again').hidden = false; setTimeout(() => one('status').textContent = 'Saved', 300) }, 100)`
    const local = await serve(t, {'/':form({init:keyHeader, rejected:itself, lost:itself})})
    const base = {...plainFlow, url:local.origin + '/', retry:{action:'#again'}, resend:{key:{header:'X-Key'}, action:'#again'}}
    for (const scenario of ['retry','resend']) {
      const result = await audit(browser,base,scenario)
      fails(result,'Second POST sent before the ' + scenario + ' action')
      assert.deepEqual([result.attempts,result.usable],[2,null])
    }
  })
  await t.test('retry and resend fail when a judged text is not visible', async t => {
    // The hidden flag of the status for each send, set when the request starts.
    const hide = "one('status').hidden = true; one('save').disabled = false; one('again').hidden = false"
    const local = await serve(t, {
      '/first':form({init:"(one('status').hidden = false, " + keyHeader + ')', rejected:hide, lost:hide}),
      '/last':form({init:"(one('status').hidden = sends > 1, " + keyHeader + ')'})})
    const both = {retry:{}, resend:{key:{header:'X-Key'}, action:'#again'}}
    for (const [scenario, reason] of [['retry','Rejection text not visible'],['resend','Lost response text not visible']]) {
      const first = await audit(browser,{...plainFlow,...both,url:local.origin + '/first'},scenario)
      fails(first,reason)
      assert.equal(first.attempts,1)
      fails(await audit(browser,{...plainFlow,...both,url:local.origin + '/last'},scenario),'Terminal status not visible')
    }
  })
  await t.test('resend names a control that sends twice with the same key', async t => {
    const local = await serve(t, {'/':form({init:keyHeader,
      lost:"one('again').hidden = false; one('again').onclick = () => { run(); fetch('/save'," + keyHeader + ') }'})})
    const result = await audit(browser,{...plainFlow,url:local.origin + '/',resend:{key:{header:'X-Key'},action:'#again'}},'resend')
    // The mock writes once for one key, so only the POST count shows the duplicate.
    fails(result,'Expected 2 POSTs to the endpoint, counted 3')
    assert.deepEqual([result.attempts,result.writes],[3,1])
  })
  await t.test('retry and resend fail when the second control sends nothing or is not unique', async t => {
    const local = await serve(t, {'/':form({init:keyHeader})})
    const base = {...plainFlow, url:local.origin + '/'}
    const retry = await audit(browser,{...base,retry:{action:'#noop'}},'retry')
    fails(retry,'Retry sent no request')
    assert.deepEqual([retry.attempts,retry.usable],[1,true])
    const resend = await audit(browser,{...base,resend:{key:{header:'X-Key'},action:'#noop'}},'resend')
    fails(resend,'Resend sent no request')
    assert.deepEqual(resend.key.sent,[true])
    // Two matches are not usable, even when the first of them would work.
    fails(await audit(browser,{...base,retry:{action:'#save, #noop'}},'retry'),
      'Retry action not usable after rejection: #save, #noop')
  })
  await t.test('resend compares keys per attempt and records the bodies', async t => {
    const unset = ['undefined','null','{}']
    const json = body => "{method:'POST', headers:{'Content-Type':'application/json', 'X-Key':'k1'}, body:JSON.stringify(" + body + ")}"
    const local = await serve(t, {
      '/dropped':form({init:"{method:'POST', headers:sends === 1 ? {'X-Key':'k1'} : {}}"}),
      '/object':form({init:json('{attempt:{id:1}}')}),
      '/objects':form({init:json('{attempt:{id:sends}}')}),
      '/payload':form({init:json('{qty:sends}')}),
      '/null':form({init:json('{attempt:null}')}),
      ...Object.fromEntries(unset.map((value, i) =>
        ['/unset-' + i, form({init:"{method:'POST', headers:{'X-Key':" + value + "}}"})]))})
    const at = (path, key) => audit(browser,{...plainFlow,url:local.origin + path,resend:{key,action:'#again'}},'resend')
    const dropped = await at('/dropped',{header:'X-Key'})
    fails(dropped,'Declared key missing from attempt 2: header X-Key')
    assert.deepEqual([dropped.attempts,dropped.writes,dropped.key.sent,dropped.key.same],[2,2,[true,false],null])
    const object = await at('/object',{body:'attempt'})
    assert.equal(object.passed, true, JSON.stringify(object))
    const objects = await at('/objects',{body:'attempt'})
    fails(objects,'Resend carried a different key than the first attempt')
    assert.deepEqual([objects.key.same,objects.key.sameBody,objects.writes],[false,false,2])
    // An inherited member of the parsed body is not a sent field.
    for (const name of ['constructor','toString','__proto__'])
      fails(await at('/payload',{body:name}),'Declared key missing from attempt 1: body field ' + name)
    fails(await at('/null',{body:'attempt'}),'Declared key missing from attempt 1: body field attempt')
    // fetch turns an unset variable into the text undefined, null or [object Object]. That is not a key.
    for (const i of unset.keys()) {
      const result = await at('/unset-' + i,{header:'X-Key'})
      fails(result,'Declared key missing from attempt 1: header X-Key')
      assert.deepEqual(result.key.sent,[false])
    }
    // Same key with another payload passes. The difference is recorded, not judged.
    const payload = await at('/payload',{header:'X-Key'})
    assert.equal(payload.passed, true, JSON.stringify(payload))
    assert.deepEqual(payload.key,{in:'header', name:'X-Key', sent:[true,true], same:true, sameBody:false})
    assert.ok(!JSON.stringify(payload).includes('k1'))
  })

  // One-off page that loads /recent into #recent. Each argument is script text.
  const loading = ({failed = "recent.textContent = 'Could not load.'; reload.hidden = false",
    loaded = "recent.textContent = '2 recent orders'", retry = 'load()', start = 'load()'} = {}) =>
    `<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>
    <button id="save">Save</button><p role="status" id="status">Ready</p>
    <p id="recent">Loading…</p><button id="reload" type="button" hidden>Try again</button></main><script>
    const recent = document.querySelector('#recent'), reload = document.querySelector('#reload')
    const failed = response => { ${failed} }
    const load = async () => {
      let response
      try { response = await fetch('/recent') } catch { return failed() }
      if (!response.ok) return failed(response)
      ${loaded}
    }
    reload.onclick = () => { ${retry} }
    ${start}
    </script></html>`
  const items = [200, {'Content-Type':'application/json'}, '{"items":["a","b"]}']
  const loadFlow = {...plainFlow, load:{endpoint:'/recent', status:'#recent', failed:'Could not load.',
    retry:'#reload', loaded:'2 recent orders'}}

  await t.test('load retry needs a new request and visible texts', async t => {
    const local = await serve(t, {'/recent':items,
      '/':loading(),
      '/fake':loading({retry:"recent.textContent = '2 recent orders'"}),
      '/other':loading({loaded:"recent.textContent = 'Something else'"}),
      '/unseen':loading({failed:"recent.textContent = 'Could not load.'; recent.hidden = true; reload.hidden = false"}),
      '/vanish':loading({loaded:"recent.textContent = '2 recent orders'; recent.hidden = true"})})
    const at = path => audit(browser,{...loadFlow,url:local.origin + path},'load')
    const good = await at('/')
    assert.equal(good.passed, true, JSON.stringify(good))
    assert.deepEqual([good.loads,good.retried],[3,true])
    assert.equal(local.hits.filter(hit => hit === 'GET /recent').length,1)
    const fake = await at('/fake')
    fails(fake,'Load retry sent no request')
    assert.deepEqual([fake.loads,fake.retried,fake.states.at(-1).text],[2,false,'2 recent orders'])
    assert.equal(local.hits.filter(hit => hit === 'GET /recent').length,1)
    fails(await at('/other'),'Loaded text not shown after retry')
    fails(await at('/unseen'),'Load failure text not visible on HTTP ' + faultStatus)
    fails(await at('/vanish'),'Loaded text not visible after retry')
  })
  await t.test('load names the fault that got no request and serves the stated status', async t => {
    const local = await serve(t, {'/recent':items,
      '/once':loading({failed:"sessionStorage.setItem('failed','1'); recent.textContent = 'Could not load.'; reload.hidden = false",
        start:"if (sessionStorage.getItem('failed')) failed(); else load()"}),
      '/code':loading({failed:"recent.textContent = 'Failed ' + (response ? response.status : 'network')"})})
    const once = await audit(browser,{...loadFlow,url:local.origin + '/once'},'load')
    assert.equal(once.passed, null, JSON.stringify(once))
    assert.equal(once.untested,'Page did not request the load endpoint after reload under a dropped connection')
    assert.deepEqual([once.loads,once.faults,once.retried,once.failure],[1,['status ' + faultStatus],null,undefined])
    assert.equal(faultStatus,503)
    const code = await audit(browser,{...plainFlow,url:local.origin + '/code',
      load:{endpoint:'/recent', status:'#recent', failed:'Failed ' + faultStatus, faults:['status']}},'load')
    assert.equal(code.passed, true, JSON.stringify(code))
    assert.deepEqual(code.faults,['status ' + faultStatus])
  })
  await t.test('load reads the failure text again after a pause', async t => {
    const local = await serve(t, {'/recent':items,
      // Replaced once the runner has read the failure text, whatever the speed of the machine.
      '/empty':loading({failed:`recent.textContent = 'Could not load.'
        Object.defineProperty(recent,'innerText',{get() {
          const text = recent.textContent
          if (text === 'Could not load.') setTimeout(() => recent.textContent = 'No orders')
          return text
        }})`}),
      // Retries by itself three times. Every request under the fault gets the fault.
      '/again':loading({failed:"recent.textContent = 'Could not load.'; if ((window.tries = (window.tries ?? 0) + 1) < 3) setTimeout(load, 20)"})})
    const {retry, loaded, ...once} = loadFlow.load
    const at = (path, extra) => audit(browser,{...loadFlow,url:local.origin + path,load:{...once,...extra}},'load')
    fails(await at('/empty',{empty:'No orders'}),'Failed load shown as the empty state on HTTP 503')
    fails(await at('/empty'),'Load failure text replaced on HTTP 503')
    const again = await at('/again')
    assert.equal(again.passed, true, JSON.stringify(again))
    assert.deepEqual([again.loads,again.faults],[6,['status 503','network']])
  })
  await t.test('load needs only its own status and defaults to the top-level one', async t => {
    const local = await serve(t, {'/recent':items,
      // An error view replaces the page, the top-level status included.
      '/view':loading({failed:`document.querySelector('main').innerHTML =
        '<h1>Runner test</h1><p id="recent">Could not load.</p><button id="reload">Try again</button>'
        document.querySelector('#reload').onclick = load`,
        loaded:"document.querySelector('#recent').textContent = '2 recent orders'"}),
      '/shared':loading({failed:"document.querySelector('#status').textContent = 'Could not load.'"})})
    await passes({...loadFlow,url:local.origin + '/view'},'load')
    await passes({...loadFlow,url:local.origin + '/shared',load:{endpoint:'/recent', failed:'Could not load.'}},'load')
  })
  await t.test('load blocks a write and a failure outranks untested', async t => {
    const local = await serve(t, {'/recent':items,
      '/writes':loading({start:"fetch('/save',{method:'POST'}).catch(() => {}); load()"}),
      '/outside':html('<button id="pre" type="button">Next</button><p id="step">One</p><input id="h" aria-label="H" hidden>',
        "fetch('http://example.invalid/x').catch(() => {})\n"
        + "document.querySelector('#pre').onclick = () => document.querySelector('#step').textContent = 'Two'")})
    const writes = await audit(browser,{...loadFlow,url:local.origin + '/writes'},'load')
    fails(writes,'Load wrote before commit')
    assert.deepEqual([writes.attempts,writes.writes,writes.blocked],[0,0,1])
    assert.ok(!local.hits.some(hit => hit.startsWith('POST')))
    // Both runs also meet an untested reason: no load request, and an enter field that no step shows.
    const base = {...plainFlow, url:local.origin + '/outside', enter:{field:'#h'},
      steps:[{action:'#pre', expected:'Two', status:'#step'}], load:{endpoint:'/recent', failed:'Could not load.'}}
    for (const scenario of ['load','enter']) {
      const result = await audit(browser,base,scenario)
      fails(result,'Blocked 1 request outside the allowed set')
      assert.equal(result.untested,undefined)
    }
  })
  await t.test('enter is untested when the browser would not submit the form', async t => {
    const entry = (field, button = '', form = '') => `<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>
      <form ${form}><label for="qty">Units</label>${field}<button id="save" ${button}>Save</button></form>
      <p role="status" id="status">Ready</p></main><script>
      const post = () => fetch('/save',{method:'POST'}).catch(() => {})
      document.querySelector('form').onsubmit = event => { event.preventDefault(); post() }
      </script></html>`
    const key = `onkeydown="if (event.key === 'Enter') post()"`
    const local = await serve(t, {
      '/required':entry('<input id="qty" required>'),
      '/disabled':entry('<input id="qty">','disabled'),
      '/filled':entry('<input id="qty" required value="2">'),
      '/novalidate':entry('<input id="qty" required>','','novalidate'),
      '/formnovalidate':entry('<input id="qty" required>','formnovalidate'),
      '/novalidate-quiet':entry('<input id="qty" required>','','novalidate').replace('; post() }',' }'),
      '/formnovalidate-quiet':entry('<input id="qty" required>','formnovalidate').replace('; post() }',' }'),
      '/key':entry('<input id="qty" required ' + key + '>'),
      '/area':entry('<textarea id="qty" required></textarea>'),
      '/area-key':entry('<textarea id="qty" ' + key + '></textarea>')})
    const at = path => audit(browser,{...plainFlow,url:local.origin + path,enter:{field:'#qty'}},'enter')
    for (const path of ['/required','/disabled']) {
      const result = await at(path)
      assert.equal(result.passed, null, path + ' ' + JSON.stringify(result))
      assert.equal(result.untested,'Form invalid or its submit button disabled at Enter: #qty')
      assert.deepEqual([result.failure,result.blocked,result.entered.status],[undefined,0,'Ready'])
    }
    // A write that was seen is reported, whatever state the form was in.
    for (const path of ['/filled','/novalidate','/formnovalidate','/key','/area-key'])
      fails(await at(path),'Enter in #qty wrote before commit')
    // A form that skips browser validation does submit, so a quiet Enter there is a pass, not untested.
    for (const path of ['/novalidate-quiet','/formnovalidate-quiet']) assert.equal((await at(path)).passed, true, path)
    // Enter in a textarea never submits its form, so the state of the form does not matter.
    assert.equal((await at('/area')).passed,true)
  })
  await t.test('load and enter need no terminal text', async () => {
    const bare = {...flow, expected:{}}
    await passes(bare,'load','enter')
    await assert.rejects(audit(browser,bare,'normal'),/Supply expected terminal text/)
    await assert.rejects(audit(browser,bare,'live'),/Supply expected terminal text/)
  })
  await t.test('enter needs one visible, editable text field', async t => {
    const key = "event => { if (event.key === 'Enter') fetch('/save',{method:'POST'}).catch(() => {}) }"
    const local = await serve(t, {'/':html('<label for="d">A</label><input id="d" disabled><label for="r">B</label><input id="r" readonly>'
      + '<label for="c">C</label><input id="c" type="checkbox"><label for="h">D</label><input id="h" hidden>'
      + '<label for="n">E</label><input id="n"><label for="m">F</label><input id="m"><button id="pre" type="button">Next</button><p id="step">One</p>',
      "for (const id of ['d','r','c','h']) document.querySelector('#' + id).onkeydown = " + key + "\n"
      + "document.querySelector('#n').onkeydown = event => { if (event.key === 'Enter') setTimeout(() => fetch('/save',{method:'POST'}).catch(() => {}), 150) }\n"
      + "document.querySelector('#m').onkeydown = () => setTimeout(() => document.querySelector('#status').textContent = 'Moved', 200)\n"
      + "document.querySelector('#pre').onclick = async () => { await fetch('/save',{method:'POST'}).catch(() => {});"
      + " document.querySelector('#step').textContent = 'Two' }")})
    const at = (field, extra) => audit(browser,{...plainFlow,url:local.origin + '/',enter:{field},...extra},'enter')
    for (const field of ['#d','#r','#c']) {
      const result = await at(field)
      fails(result,'Enter field is not an editable text input or textarea: ' + field)
      assert.deepEqual([result.blocked,result.entered.status],[0,null])
    }
    fails(await at('#h'),'Enter field not visible: #h')
    fails(await at('input'),'Enter field must match exactly one element, matched 6: input')
    // The status is read right after the wait, before the scan. Text set 200 ms after Enter shows the wait took place.
    const waited = await at('#m')
    assert.deepEqual([waited.passed,waited.entered.status],[true,'Moved'],JSON.stringify(waited))
    // A write that follows Enter after a short pause is still seen.
    const late = await at('#n')
    fails(late,'Enter in #n wrote before commit')
    assert.deepEqual([late.attempts,late.blocked],[0,1])
    // A write during an earlier step is named by its step.
    fails(await at('#n',{steps:[{action:'#pre', expected:'Two', status:'#step'}]}),'Step 1 wrote before commit')
    // An equivalent selector is not the fill key, so the field is never shown. Untested, not failed.
    const alias = await audit(browser,{...flow,timeout:QUICK,enter:{field:'input#qty'}},'enter')
    assert.equal(alias.passed, null, JSON.stringify(alias))
    assert.equal(alias.untested,'No step fills the enter field and it is not visible after the last step: input#qty')
    assert.deepEqual([alias.failure,alias.entered.step,alias.blocked],[undefined,null,0])
  })
  await t.test('live needs one rendered status at the commit and the same region at the end', async t => {
    // `pre` runs before the commit, `done` runs with the result.
    const page = (status, pre, done) => `<!doctype html><html lang="en"><title>Runner test</title><main><h1>Runner test</h1>
      <button id="pre" type="button">Next</button><p id="step">One</p><button id="save" type="button">Save</button>${status}</main><script>
      const main = document.querySelector('main')
      document.querySelector('#pre').onclick = () => { ${pre}; document.querySelector('#step').textContent = 'Two' }
      document.querySelector('#save').onclick = async () => { await fetch('/save',{method:'POST'}); ${done} }
      </script></html>`
    const ready = '<p role="status" class="s" id="status">Ready</p>'
    const insert = "main.insertAdjacentHTML('beforeend','<p role=\"status\" id=\"status\">Saved</p>')"
    const set = "document.querySelector('#status').textContent = 'Saved'"
    // Runs `change` right after the runner first reads where the result is, whatever the speed of the machine.
    const afterRead = change => set + `; const {contains} = Node.prototype
      Node.prototype.contains = function (node) {
        if (node?.id === 'status') { Node.prototype.contains = contains; queueMicrotask(() => { ${change} }) }
        return contains.call(this, node)
      }`
    const within = '<div role="status" id="region"><span id="status">Ready</span></div>'
    const local = await serve(t, {
      '/absent':page(ready, "document.querySelector('#status').remove()", insert),
      '/twin':page(ready, "main.insertAdjacentHTML('beforeend','<p class=\"s\">Ready</p>')", set),
      '/hidden':page('<p role="status" id="status" hidden></p>', '', set + "; document.querySelector('#status').hidden = false"),
      '/empty':page('<p role="status" id="status"></p>', '', set),
      '/late':page(ready, '', set + "; setTimeout(() => { document.querySelector('#status').outerHTML = '<p role=\"status\" id=\"status\">Saved</p>' }, 50)"),
      '/replaced':page(ready, '', afterRead("document.querySelector('#status').outerHTML = '<p role=\"status\" id=\"status\">Saved</p>'")),
      '/moved':page('<div role="status" id="region"><span id="status">Ready</span></div>', '',
        "document.querySelector('#status').remove(); main.insertAdjacentHTML('beforeend','<p id=\"status\">Saved</p>')"),
      '/silenced':page(ready, '', "document.querySelector('#status').setAttribute('aria-live','off'); " + set),
      '/between':page('<div role="status" id="region"><span id="wrap"><span id="status">Ready</span></span></div>', '',
        "document.querySelector('#wrap').setAttribute('aria-live','off'); " + set),
      '/louder':page(ready, '', "document.querySelector('#status').setAttribute('role','alert'); " + set),
      '/nested':page(within, '', "document.querySelector('#status').setAttribute('role','alert'); " + set),
      '/nested-polite':page(within, '', "document.querySelector('#status').setAttribute('aria-live','polite'); " + set),
      '/nested-demoted':page(within, '', "document.querySelector('#status').setAttribute('role','alert'); "
        + "document.querySelector('#region').removeAttribute('role'); " + set),
      '/veiled':page('<p role="status" id="status" style="visibility:hidden"></p>', '', set + "; document.querySelector('#status').style.visibility = ''"),
      '/closed':page('<div id="box">' + ready + '</div>', '', afterRead("document.querySelector('#box').remove()")),
      '/lapsed':page(ready, '', set + "; setTimeout(() => document.querySelector('#status').removeAttribute('role'), 50)"),
      '/leave':page(ready, '', "location.href = '/done'"),
      '/done':page('<p role="status" id="status">Saved</p>', '', '')})
    const steps = [{action:'#pre', expected:'Two', status:'#step'}]
    const at = (path, extra) => audit(browser,{...plainFlow,url:local.origin + path,live:true,...extra},'live')
    await passes({...plainFlow,url:local.origin + '/absent',steps},'normal')
    const absent = await at('/absent',{steps})
    fails(absent,'Status has no live region before the commit: #status')
    assert.deepEqual([absent.live.before,absent.attempts],[false,0])
    const twin = await at('/twin',{steps,status:'.s'})
    fails(twin,'Status selector must match exactly one element, matched 2: .s')
    assert.deepEqual([twin.live.before,twin.attempts],[null,0])
    for (const path of ['/hidden','/veiled']) {
      const hidden = await at(path)
      assert.equal(hidden.passed, null, JSON.stringify(hidden))
      assert.equal(hidden.untested,'Live region hidden before the commit, not comparable')
      assert.deepEqual([hidden.live.before,hidden.live.shown,hidden.failure],[true,false,undefined])
    }
    const empty = await at('/empty')
    assert.equal(empty.passed, true, JSON.stringify(empty))
    assert.equal(empty.live.shown,true)
    const late = await at('/late')
    fails(late,'Result is not inside the live region present before the commit: #status')
    assert.equal(late.live.persisted,false)
    // Replaced right after the first read: both facts must describe the same moment.
    const replaced = await at('/replaced')
    fails(replaced,'Result is not inside the live region present before the commit: #status')
    assert.deepEqual([replaced.live.persisted,replaced.live.stillLive],[false,null])
    // A status that is gone at the second read was in the region at the first. The first reading stays.
    const closed = await at('/closed')
    assert.equal(closed.passed, true, JSON.stringify(closed))
    assert.deepEqual([closed.live.persisted,closed.live.stillLive],[true,true])
    const lapsed = await at('/lapsed')
    fails(lapsed,'Live region present before the commit is no longer the live region of the status at the result: #status')
    // The region node survives, but the result is written outside it.
    const moved = await at('/moved')
    fails(moved,'Result is not inside the live region present before the commit: #status')
    assert.deepEqual([moved.live.on,moved.live.persisted,moved.live.stillLive],['ancestor',false,null])
    // aria-live off on the region ends the search, exactly as before the commit.
    const silenced = await at('/silenced')
    fails(silenced,'Live region present before the commit is no longer the live region of the status at the result: #status')
    assert.deepEqual([silenced.live.persisted,silenced.live.stillLive],[true,false])
    const between = await at('/between')
    fails(between,'Live region present before the commit is no longer the live region of the status at the result: #status')
    assert.deepEqual([between.live.on,between.live.persisted,between.live.stillLive],['ancestor',true,false])
    // Another live role is still a live region. The politeness level is not judged.
    const louder = await at('/louder')
    assert.equal(louder.passed, true, JSON.stringify(louder))
    assert.equal(louder.live.stillLive,true)
    // A nearer live region that appears with the result does not hide the unchanged one above it.
    for (const path of ['/nested','/nested-polite']) {
      const nested = await at(path)
      assert.equal(nested.passed, true, JSON.stringify(nested))
      assert.deepEqual(nested.live,{before:true, shown:true, role:'status', ariaLive:null, on:'ancestor', persisted:true, stillLive:true})
    }
    // The nearer region does not stand in for the one that was there before the commit.
    const demoted = await at('/nested-demoted')
    fails(demoted,'Live region present before the commit is no longer the live region of the status at the result: #status')
    assert.deepEqual([demoted.live.persisted,demoted.live.stillLive],[true,false])
    const leave = await at('/leave')
    assert.equal(leave.passed, null, JSON.stringify(leave))
    assert.equal(leave.untested,'Page changed between commit and result, live region not comparable')
    assert.deepEqual([leave.live.before,leave.live.persisted,leave.live.stillLive,leave.failure,leave.writes],[true,null,null,undefined,1])
  })
  await t.test('the count message for one POST is unchanged', async () => {
    const double = await audit(browser,{...config,url:origin + '/broken'},'double')
    assert.equal(double.failure,'Expected 1 POST to the endpoint, counted 2')
  })
  await t.test('malformed declarations are rejected in every scenario', async () => {
    const bad = [
      [{retry:[]}, /retry takes an optional action selector and values flag/],
      [{retry:{action:1}}, /retry takes/],
      [{retry:{values:'no'}}, /retry takes/],
      [{resend:{}}, /resend needs key\.header or key\.body, and optional action, expected and values/],
      [{resend:{key:{header:'a', body:'b'}}}, /resend needs/],
      [{resend:{key:{header:''}}}, /resend needs/],
      [{resend:{key:{body:'a'}, action:1}}, /resend needs/],
      [{load:{endpoint:'http://localhost:1/recent', failed:'x'}}, /same-origin/],
      [{load:{endpoint:'/recent'}}, /same-origin load endpoint/],
      [{load:{endpoint:'/recent', failed:'x', retry:'#reload'}}, /same-origin/],
      [{load:{endpoint:'/recent', failed:'x', faults:[]}}, /same-origin/],
      [{load:{endpoint:'/recent', failed:'x', faults:['status','status']}}, /same-origin/],
      [{load:{endpoint:'/recent', failed:'x', faults:['timeout']}}, /same-origin/],
      [{enter:{}}, /enter needs a field selector/],
      [{enter:'#qty'}, /enter needs/],
      [{live:'yes'}, /live must be true or false/],
      // The page URL as load endpoint would fault the document itself.
      [{load:{endpoint:'/wizard', failed:'x'}}, /same-origin load endpoint/],
      [{load:{endpoint:'/wizard#recent', failed:'x'}}, /same-origin load endpoint/],
      // null and false do not switch a check off. Only live takes false.
      [{retry:null}, /retry takes/], [{retry:false}, /retry takes/], [{resend:null}, /resend needs/],
      [{load:null}, /same-origin load endpoint/], [{enter:null}, /enter needs/], [{live:null}, /live must be true or false/]]
    for (const [extra, pattern] of bad) for (const scenario of ['normal', 'load'])
      await assert.rejects(audit(browser,{...flow,...extra},scenario),pattern,JSON.stringify(extra))
    await assert.rejects(audit(browser,{...flow,expected:{normal:'Saved',lost:'x'}},'retry'),/Supply expected terminal text/)
    await assert.rejects(audit(browser,{...flow,expected:{normal:'Saved',reject:'x'}},'resend'),/Supply expected terminal text/)
    const off = await audit(browser,{...flow,live:false},'live')
    assert.deepEqual([off.passed,off.untested,off.attempts],[null,'Needs a live declaration',0])
  })
})

test('static report escapes content and needs no scripts', () => {
  const html = render([
    {scenario:'normal', passed:true, attempts:1, writes:1, blocked:0, scanned:true, incomplete:0,
      states:[{label:'final', text:'<img src=x onerror=alert(1)>', visible:true}],
      violations:[{id:'label', impact:'critical', count:2, help:'javascript:alert(1)'}]},
    {scenario:'back', passed:null, untested:'Needs steps', attempts:0, writes:0, blocked:0, scanned:false, violations:[]},
    {scenario:'"><script>x</script>', passed:false, error:'boom & <b>'}
  ], {files:['normal-final.png','../normal-escape.png','back.txt'], source:'evals/<flow>.json'})
  assert.match(html,/1 pass, 1 fail, 1 untested of 3 scenarios/)
  assert.ok(!/<script|<img|javascript:|https?:\/\//.test(html))
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'))
  assert.ok(html.includes('<a href="normal-final.png">final</a>'))
  assert.ok(!html.includes('normal-escape'))
  assert.ok(html.includes('boom &amp; &lt;b&gt;'))
  assert.ok(html.includes('not scanned'))
  const recovered = render([
    {scenario:'retry', passed:true, attempts:2, writes:1, blocked:0, kept:true, usable:true, states:[], violations:[]},
    {scenario:'resend', passed:false, failure:'Resend carried a different key than the first attempt', attempts:2, writes:2,
      blocked:0, kept:null, usable:true, key:{in:'header', name:'<b>Key', sent:[true,true], same:false}, states:[], violations:[]},
    {scenario:'load', passed:true, attempts:0, writes:0, blocked:0, loads:3, faults:['status 503','network'], retried:true,
      states:[], violations:[]},
    {scenario:'enter', passed:true, attempts:0, writes:0, blocked:0,
      entered:{field:'#qty<i>', step:2, status:'Step 2 <of> 3'}, states:[], violations:[]},
    {scenario:'live', passed:true, attempts:1, writes:1, blocked:0,
      live:{before:true, role:'status', ariaLive:null, on:'self', persisted:true, stillLive:true}, states:[], violations:[]}])
  assert.ok(!/<script|<img|<b>|<i>|javascript:|https?:\/\//.test(recovered))
  for (const row of ['entered values kept after failure: yes', 'retry action usable: yes', 'resend action usable: yes',
    'declared key sent on 2 of 2 observed POSTs', 'same key on resend: no',
    'load retry sent a request and showed the loaded text: yes', 'Load requests: 3',
    'Enter pressed in #qty&lt;i&gt;. Status after it: Step 2 &lt;of&gt; 3. Recorded, not judged.',
    'live region present before the commit: yes', 'same live region held the result: yes',
    'that node was still a live region at the result: yes',
    'Markup fact. Not screen reader output.', 'not proof of deduplication'])
    assert.ok(recovered.includes(row), row)
  assert.equal(recovered.split('entered values kept after failure').length, 2)
  // A null kept is stated for retry and resend, so a pass does not read as covering the values.
  assert.equal(recovered.split('entered values after failure: not judged').length, 2)
  assert.equal(recovered.split('retry action usable').length, 2)
  // The key row counts observed POSTs. It is absent when none was seen or a body was unreadable.
  const resent = sent => render([{scenario:'resend', passed:false, failure:'x', attempts:sent.length, writes:1, blocked:0,
    kept:null, usable:false, key:{in:'header', name:'k', sent, same:null, sameBody:null}, states:[], violations:[]}])
  assert.ok(resent([true]).includes('declared key sent on 1 of 1 observed POSTs'))
  assert.ok(resent([true]).includes('resend action usable: no') && !resent([true]).includes('retry action'))
  assert.ok(resent([true,false]).includes('declared key sent on 1 of 2 observed POSTs'))
  assert.ok(!resent([]).includes('declared key') && !resent([null,null]).includes('declared key'))
  assert.ok(!html.includes('Load requests') && !html.includes('Enter pressed') && !html.includes('Markup fact'))
  assert.throws(() => render({}),/array/)
  assert.throws(() => render([null]),/array/)
})
