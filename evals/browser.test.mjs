import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { fixture } from './fixture.mjs'
import { createServer } from 'node:http'
import { cases, audit, delay } from '../scripts/audit-flow.mjs'
import { render } from '../scripts/report.mjs'
import config from './flow.json' with {type:'json'}
import multistep from './flow-multistep.json' with {type:'json'}

const declared = ['back', 'interrupt']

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
  const variant = name => ({...flow, url:flow.url + '/' + name, timeout:1000})
  for (const scenario of cases) await t.test(scenario, async () => {
    const result = await audit(browser,flow,scenario)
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
    const dropped = await audit(browser,{...corrected, url:flow.url + '/valueless', timeout:1000},'interrupt')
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
    const result = await audit(browser,{...flow,steps,timeout:1000},'normal')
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
  assert.throws(() => render({}),/array/)
  assert.throws(() => render([null]),/array/)
})
