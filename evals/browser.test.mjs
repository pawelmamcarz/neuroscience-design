import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { fixture } from './fixture.mjs'
import { cases, audit } from '../scripts/audit-flow.mjs'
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
