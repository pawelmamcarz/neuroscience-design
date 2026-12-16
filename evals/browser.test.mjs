import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { fixture } from './fixture.mjs'
import { cases, audit } from '../scripts/audit-flow.mjs'
import config from './flow.json' with {type:'json'}

test('save flow with simulated writes', async t => {
  const server = fixture().listen(0,'127.0.0.1')
  t.after(() => server.close())
  await once(server,'listening')
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const url = 'http://127.0.0.1:' + server.address().port
  for (const scenario of cases) await t.test(scenario, async () => {
    const result = await audit(browser,{...config,url},scenario)
    assert.ok(result.passed, JSON.stringify(result))
    if (scenario === 'lost') assert.equal(result.reconciled,true)
    assert.deepEqual(result.violations,[])
  })
  await t.test('detects duplicate writes',async () => {
    const result = await audit(browser,{...config,url:url+'/broken'},'double')
    assert.equal(result.writes,2)
    assert.equal(result.passed,false)
  })
})
