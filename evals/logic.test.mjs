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

// The number the READMEs quote. Change all of them together.
const SCENARIO_COUNT = 62

test('incomplete reviews cannot pass and failures identify the criterion', () => {
  assert.equal(scenarios.length, SCENARIO_COUNT)
  assert.equal(new Set(scenarios.map(s=>s.id)).size,scenarios.length)
  assert.throws(()=>grade([]))
  const rows = scenarios.map(s=>({id:s.id,pass:s.criteria.map(()=>true),evidence:'test fixture'}))
  rows[0].pass[0]=false
  assert.deepEqual(grade(rows).failures,[{id:1,criterion:scenarios[0].criteria[0]}])
})

test('scenarios are well formed and cover every mode', async () => {
  const { readFile, readdir } = await import('node:fs/promises')
  const root = new URL('../', import.meta.url)
  const modes = (await readdir(new URL('commands/', root))).map(f => f.replace(/\.md$/, '')).sort()
  assert.equal(modes.length, 9)
  scenarios.forEach((s,i) => {
    assert.equal(s.id, i+1)
    // mode is optional: set only where the prompt asks for that mode in plain words.
    assert.deepEqual(Object.keys(s).filter(k => k !== 'mode'), ['id','prompt','criteria'])
    if ('mode' in s) assert.ok(modes.includes(s.mode), 'Unknown mode in scenario ' + s.id)
    assert.ok(typeof s.prompt === 'string' && s.prompt.trim())
    assert.ok(Array.isArray(s.criteria) && s.criteria.length >= 2)
    assert.ok(s.criteria.every(c => typeof c === 'string' && c.trim()))
    assert.equal(new Set(s.criteria).size, s.criteria.length)
  })
  // Coverage comes from the explicit field. A mode name appearing as an incidental word does not count.
  for (const mode of modes) assert.ok(scenarios.some(s => s.mode === mode), 'No scenario for mode ' + mode)
  const covers = list => modes.every(mode => list.some(s => s.mode === mode))
  assert.ok(!covers(scenarios.filter(s => s.mode !== 'design')))
  assert.ok(!covers(scenarios.filter(s => s.mode !== 'test')))
  // The stated count stays true in every document that quotes it.
  assert.equal(scenarios.length, SCENARIO_COUNT)
  for (const [doc, pattern] of [['README.md', /\[(\d+) human-graded scenarios\]/], ['README.pl.md', /\[(\d+) scenariuszach/], ['evals/README.md', /\[(\d+) tasks\]/]])
    assert.equal(Number((await readFile(new URL(doc, root), 'utf8')).match(pattern)?.[1]), SCENARIO_COUNT, doc)
  // One outcome per criterion, so a partial miss shows which part failed.
  const skill = await readFile(new URL('SKILL.md', root), 'utf8')
  const explain = scenarios.find(s => s.id === 27).criteria
  assert.equal(explain.length, 4)
  assert.ok(scenarios.every(s => s.criteria.every(c => !/a mechanism, a counterexample and a measurable prediction/i.test(c) && !skill.includes(c))))
  const rows = scenarios.map(s=>({id:s.id,pass:s.criteria.map(()=>true),evidence:'test fixture'}))
  rows[26].pass[1] = false
  assert.deepEqual(grade(rows).failures, [{id:27, criterion:explain[1]}])
  assert.equal(scenarios.find(s => s.id === 26).criteria.length, 4)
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

test('Codex and Grok load the same versioned workflow as Claude Code', async () => {
  const { readFile, stat } = await import('node:fs/promises')
  const root = new URL('../', import.meta.url)
  const read = path => readFile(new URL(path, root), 'utf8')
  const json = async path => JSON.parse(await read(path))
  const [pkg, lock, plugin, claude, marketplace] = await Promise.all([
    'package.json', 'package-lock.json', 'plugin.json', '.claude-plugin/plugin.json', '.agents/plugins/marketplace.json'
  ].map(json))
  assert.equal(plugin.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  for (const manifest of [plugin, claude, lock, lock.packages['']]) {
    assert.equal(manifest.name, pkg.name)
    assert.equal(manifest.version, pkg.version)
  }
  assert.equal(marketplace.name, plugin.name)
  const entry = marketplace.plugins.find(p => p.name === plugin.name)
  assert.equal(entry.source.source, 'local')
  assert.equal(entry.policy.installation, 'AVAILABLE')
  const base = new URL(entry.source.path, root)
  assert.deepEqual(await json(new URL('plugin.json', base)), plugin)
  const ui = plugin.extensions['com.openai'].interface
  assert.ok((await stat(new URL(ui.logo, base))).isFile())

  // Claude Code scans skills/ by default. A skills key naming the root would load the workflow twice.
  assert.ok(!('skills' in claude))

  const path = new URL('skills/' + plugin.name + '/SKILL.md', base)
  const adapter = await read(path)
  const workflow = await read('SKILL.md')
  const target = adapter.match(/\]\(([^)]+SKILL\.md)\)/)[1]
  assert.equal(new URL(target, path).href, new URL('SKILL.md', root).href)
  assert.equal(adapter.split('---')[1], workflow.split('---')[1])
  assert.ok(workflow.split('---')[1].includes('version: "' + pkg.version + '"'))
})
