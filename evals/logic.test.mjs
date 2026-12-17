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

test('field cases keep their template, count and links', async () => {
  const { readFile, readdir, access } = await import('node:fs/promises')
  const root = new URL('../', import.meta.url)
  const dir = new URL('examples/field-cases/', root)
  const files = (await readdir(dir)).filter(f => f.endsWith('.md') && f !== 'README.md').sort()
  assert.ok(files.length > 0)
  const fields = ['Before', 'Cause', 'Fix', 'Evidence', 'Severity if unfixed', 'Check to reuse', 'See']
  const index = await readFile(new URL('README.md', dir), 'utf8')
  let total = 0
  for (const file of files) {
    const text = await readFile(new URL(file, dir), 'utf8')
    assert.ok(text.split('\n').some(l => l.startsWith('> Real fixes, anonymized.')), file + ' lacks the disclaimer')
    // A case runs from its heading to the next heading of any level.
    const cases = text.split(/^### /m).slice(1).map(c => c.split(/^## /m)[0])
    assert.ok(cases.length > 0, file)
    cases.forEach((c, i) => {
      const where = file + ' case ' + (i + 1)
      assert.ok(c.startsWith(i + 1 + '. '), where + ' is misnumbered')
      for (const f of fields) assert.ok(c.includes('**' + f + ':**'), where + ' lacks ' + f)
      const check = c.match(/\*\*Check to reuse:\*\*(.*)/)[1]
      for (const word of ['given', 'when', 'then']) assert.match(check, new RegExp('\\b' + word + '\\b', 'i'), where + ' check lacks ' + word)
    })
    // The index row states the same count as the file.
    assert.equal(Number(index.match(new RegExp('\\]\\(' + file.replace(/\./g, '\\.') + '\\) \\| (\\d+) \\|'))?.[1]), cases.length, file + ' index count')
    total += cases.length
  }
  // The stated count stays true in every document that quotes it.
  for (const [doc, pattern] of [['README.md', /\[(\d+) field cases\]/], ['README.pl.md', /\[(\d+) przypadków z praktyki\]/]])
    assert.equal(Number((await readFile(new URL(doc, root), 'utf8')).match(pattern)?.[1]), total, doc)
  // Every relative link resolves to a file.
  for (const path of [...files.map(f => 'examples/field-cases/' + f), 'examples/field-cases/README.md', 'references/fix-pitfalls.md']) {
    const base = new URL(path, root)
    for (const [, link] of (await readFile(base, 'utf8')).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(link) || link.startsWith('#')) continue
      await access(new URL(link.split('#')[0], base)).catch(() => assert.fail(path + ' links to missing ' + link))
    }
  }
})
