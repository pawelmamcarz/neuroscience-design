import test from 'node:test'
import assert from 'node:assert/strict'
import { score } from '../scripts/score.mjs'
import { grade } from '../scripts/evaluate.mjs'
import scenarios from './scenarios.json' with {type:'json'}
import rubric from '../assets/scoring-rubric.json' with {type:'json'}

test('scores only observed checks and preserves critical issues', () => {
  assert.equal(Object.values(rubric).reduce((a,r)=>a+r.weight,0),100)
  assert.equal(score({critical:[]}).score,null)
  const r = score({critical:['duplicate'],load:['+ visible',null],waiting:['- invented',null]})
  assert.equal(r.coverage,15)
  assert.equal(r.score,67)
  assert.deepEqual(r.critical,['duplicate'])
  assert.throws(()=>score({critical:[],load:[true,null]}))
})

test('incomplete reviews cannot pass and failures identify the criterion', () => {
  assert.ok(scenarios.length >= 40)
  assert.equal(new Set(scenarios.map(s=>s.id)).size,scenarios.length)
  assert.throws(()=>grade([]))
  const rows = scenarios.map(s=>({id:s.id,pass:s.criteria.map(()=>true),evidence:'test fixture'}))
  rows[0].pass[0]=false
  assert.deepEqual(grade(rows).failures,[{id:1,criterion:scenarios[0].criteria[0]}])
})

test('scenarios are well formed and cover every mode', () => {
  scenarios.forEach((s,i) => {
    assert.equal(s.id, i+1)
    assert.deepEqual(Object.keys(s), ['id','prompt','criteria'])
    assert.ok(typeof s.prompt === 'string' && s.prompt.trim())
    assert.ok(Array.isArray(s.criteria) && s.criteria.length >= 2)
    assert.ok(s.criteria.every(c => typeof c === 'string' && c.trim()))
    assert.equal(new Set(s.criteria).size, s.criteria.length)
  })
  const prompts = scenarios.map(s=>s.prompt).join('\n')
  for (const mode of [/audit/i,/design/i,/implement/i,/compare/i,/test/i,/explain/i,/research/i,/instrument/i,/ethics/i])
    assert.match(prompts, mode)
})

test('grading tolerates preliminary judge fields but never reads them', () => {
  const judge = pass => ({preliminary:true, model:'m', verdicts:[{pass, confidence:'high', evidence:'q', quote_verified:true, reason:'r'}]})
  const rows = scenarios.map(s=>({id:s.id,pass:s.criteria.map(()=>true),evidence:'human note',judge:judge(false)}))
  assert.equal(grade(rows).failures.length, 0)
  rows[1].pass[0]=null
  rows[1].judge=judge(true)
  assert.throws(()=>grade(rows), /Expected boolean/)
  rows[1].pass[0]=true
  rows[1].evidence=''
  assert.throws(()=>grade(rows), /Incomplete review/)
})

test('plugin manifest, commands and worked example stay in step', async () => {
  const { readFile, readdir } = await import('node:fs/promises')
  const root = new URL('../', import.meta.url)
  const json = async p => JSON.parse(await readFile(new URL(p, root), 'utf8'))
  const [pkg, plugin, market, example] = await Promise.all(
    ['package.json', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', 'examples/scored-save-flow.json'].map(json))
  assert.equal(plugin.version, pkg.version)
  assert.equal(market.plugins[0].name, plugin.name)
  const skill = await readFile(new URL('SKILL.md', root), 'utf8')
  const modes = [...skill.split('## Walk the flow')[0].matchAll(/^- \*\*([a-z]+)\*\*/gm)].map(m => m[1]).sort()
  const commands = (await readdir(new URL('commands/', root))).map(f => f.replace(/\.md$/, '')).sort()
  assert.deepEqual(commands, modes)
  for (const [, link] of skill.matchAll(/\]\(([^)#]+\.(?:md|json))\)/g))
    await readFile(new URL(link, root))
  const r = score(example)
  assert.equal(r.coverage, 82.5)
  assert.equal(r.score, 67)
  assert.equal(r.critical.length, 2)
})
