import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { score } from '../scripts/score.mjs'
import { grade } from '../scripts/evaluate.mjs'
import scenarios from './scenarios.json' with {type:'json'}
import rubric from '../skills/neuroscience-design/assets/scoring-rubric.json' with {type:'json'}

const root = new URL('../', import.meta.url)
const standalone = new URL('skills/neuroscience-design/', root)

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
const SCENARIO_COUNT = 100

test('incomplete reviews cannot pass and failures identify the criterion', () => {
  assert.equal(scenarios.length, SCENARIO_COUNT)
  assert.equal(new Set(scenarios.map(s=>s.id)).size,scenarios.length)
  assert.throws(()=>grade([]))
  const rows = scenarios.map(s=>({id:s.id,pass:s.criteria.map(()=>true),evidence:'test fixture'}))
  rows[0].pass[0]=false
  assert.deepEqual(grade(rows).failures,[{id:1,criterion:scenarios[0].criteria[0]}])
})

test('scenarios are well formed and cover every mode', async () => {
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
  const skill = await readFile(new URL('SKILL.md', standalone), 'utf8')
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
  const json = async p => JSON.parse(await readFile(new URL(p, root), 'utf8'))
  const [pkg, plugin, market, example] = await Promise.all(
    ['package.json', '.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', new URL('examples/scored-save-flow.json', standalone)].map(json))
  assert.equal(plugin.version, pkg.version)
  assert.equal(market.plugins[0].name, plugin.name)
  const skill = await readFile(new URL('SKILL.md', standalone), 'utf8')
  const modes = [...skill.split('## Walk the flow')[0].matchAll(/^- \*\*([a-z]+)\*\*/gm)].map(m => m[1]).sort()
  const commands = (await readdir(new URL('commands/', root))).map(f => f.replace(/\.md$/, '')).sort()
  assert.deepEqual(commands, modes)
  for (const mode of modes) {
    const command = await readFile(new URL('commands/' + mode + '.md', root), 'utf8')
    const paths = [...command.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]+?\.md)\b/g)].map(m => m[1])
    assert.ok(paths.includes('skills/' + plugin.name + '/SKILL.md'), mode)
    for (const path of paths) await readFile(new URL(path, root))
  }
  const r = score(example)
  assert.equal(r.coverage, 82.5)
  assert.equal(r.score, 67)
  assert.equal(r.critical.length, 2)
})

test('field cases keep their template, count and links', async () => {
  const { readFile, readdir, access } = await import('node:fs/promises')
  const root = new URL('../', import.meta.url)
  const dir = new URL('examples/field-cases/', standalone)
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
  for (const path of [...files.map(f => 'skills/neuroscience-design/examples/field-cases/' + f), 'skills/neuroscience-design/examples/field-cases/README.md', 'skills/neuroscience-design/references/fix-pitfalls.md']) {
    const base = new URL(path, root)
    for (const [, link] of (await readFile(base, 'utf8')).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(link) || link.startsWith('#')) continue
      await access(new URL(link.split('#')[0], base)).catch(() => assert.fail(path + ' links to missing ' + link))
    }
  }
})

test('Codex and Grok load the same versioned workflow as Claude Code', async () => {
  const read = path => readFile(new URL(path, root), 'utf8')
  const json = async path => JSON.parse(await read(path))
  const [pkg, lock, plugin, claude, marketplace, cursor, gemini, runner, kimi] = await Promise.all([
    'package.json', 'package-lock.json', 'plugin.json', '.claude-plugin/plugin.json', '.agents/plugins/marketplace.json',
    '.cursor-plugin/plugin.json', 'gemini-extension.json', 'scripts/package.json', '.kimi-plugin/plugin.json'
  ].map(json))
  assert.equal(plugin.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  // The runner package in scripts/ is released with the plugin, under the same name and number.
  for (const manifest of [plugin, claude, lock, lock.packages[''], cursor, gemini, runner, kimi]) {
    assert.equal(manifest.name, pkg.name)
    assert.equal(manifest.version, pkg.version)
  }
  // The notes a directory shows for this release describe this release.
  assert.ok(plugin.extensions['com.openai'].publication.release_notes.includes(pkg.version))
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
  assert.equal(path.href, new URL('SKILL.md', standalone).href)
  const metadata = (await read(path)).split('---')[1]
  assert.ok(metadata.includes('name: ' + pkg.name))
  assert.ok(metadata.includes('version: "' + pkg.version + '"'))
})

test('skills add discovers one portable skill with all of its local guides', async () => {
  // A root SKILL.md makes the CLI copy the entire plugin, including the nested skill.
  assert.ok(!(await readdir(root)).some(name => name.toLowerCase() === 'skill.md'))
  const files = await readdir(new URL('skills/', root), {recursive:true, withFileTypes:true})
  assert.equal(files.filter(f => f.name.toLowerCase() === 'skill.md').length, 1)
  assert.ok(!files.some(f => f.isSymbolicLink() || f.name === 'plugin.json'))
  assert.equal(await readFile(new URL('LICENSE', standalone), 'utf8'), await readFile(new URL('LICENSE', root), 'utf8'))
  await readFile(new URL('agents/openai.yaml', standalone))

  await checkLinks(standalone, await readdir(standalone, {recursive:true}))
})

test('repository guides link to the current skill and optional runner', async () => {
  const files = ['README.md', 'README.pl.md']
  for (const dir of ['commands', 'docs', 'scripts', 'evals', 'reports', 'research_notes']) {
    const entries = await readdir(new URL(dir + '/', root), {recursive:true})
    files.push(...entries.map(name => dir + '/' + name))
  }
  await checkLinks(root, files)
})

async function checkLinks(base, files) {
  for (const file of files) {
    if (!file.endsWith('.md')) continue
    const source = new URL(file, base)
    const text = await readFile(source, 'utf8')
    for (const [, link] of text.matchAll(/\]\(([^)#\s]+)/g)) {
      if (/^https?:\/\//.test(link)) continue
      const target = new URL(link, source)
      assert.ok(target.href.startsWith(base.href), file + ' links outside its package to ' + link)
      const entry = await stat(target)
      assert.ok(link.endsWith('/') ? entry.isDirectory() : entry.isFile(), file + ' links to ' + link)
    }
  }
}

test('both READMEs name the current release and keep the headings other pages link to', async () => {
  const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
  // How GitHub turns a heading into an anchor: lower case, punctuation dropped, spaces to hyphens.
  const anchors = text => [...text.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^#+\s+(.+)$/gm)]
    .map(([, heading]) => heading.trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replaceAll(' ', '-'))
  // The project website and the plugin manifests link to these. Renaming a heading breaks them.
  const kept = {
    'README.md': ['demo', 'start-with-a-task', 'install', 'claude-code', 'codex', 'standalone-skill', 'grok-build-cli', 'try-a-review'],
    'README.pl.md': ['demo', 'zacznij-od-konkretnego-zadania', 'instalacja', 'claude-code', 'codex', 'samodzielny-skill', 'grok-build-cli', 'wypróbuj-przegląd']
  }
  for (const [file, headings] of Object.entries(kept)) {
    const source = new URL(file, root)
    const text = await readFile(source, 'utf8')
    const own = anchors(text)
    for (const heading of headings) assert.equal(own.filter(a => a === heading).length, 1, file + ' needs exactly one heading for #' + heading)
    // The release is named, and every install line that pins a tag pins this one.
    assert.ok(text.includes(pkg.version), file + ' does not name ' + pkg.version)
    const pins = [...text.matchAll(/[#@ ]v(\d+\.\d+\.\d+)\b/g)].map(m => m[1])
    assert.ok(pins.length > 0, file + ' pins no tag')
    for (const pin of pins) assert.equal(pin, pkg.version, file + ' pins v' + pin)
    // Links with an anchor reach a heading. The link test above does not look past the #.
    for (const [, path, anchor] of text.matchAll(/\]\(([^)#\s]*)#([^)\s]+)\)/g)) {
      if (/^https?:\/\//.test(path)) continue
      const target = path ? await readFile(new URL(path, source), 'utf8') : text
      assert.ok(anchors(target).includes(decodeURIComponent(anchor)), file + ' links to a missing heading: ' + path + '#' + anchor)
    }
    // Images written as HTML are not seen by the link test either.
    const images = [...text.matchAll(/<img\s[^>]*?src="([^"]+)"[^>]*>/g)]
    assert.ok(images.length >= 2, file + ' shows the logo and the animation')
    for (const [tag, src] of images) {
      assert.ok(!/^[a-z]+:/i.test(src), file + ' loads an image from ' + src)
      assert.ok((await stat(new URL(src, source))).isFile(), file + ' shows ' + src)
      assert.match(tag, /\salt="[^"]+"/, file + ' has an image without a text alternative: ' + src)
    }
    for (const [, href] of text.matchAll(/<a\s[^>]*?href="([^"#]+)"/g)) {
      if (!/^[a-z]+:/i.test(href)) assert.ok((await stat(new URL(href, source))).isFile(), file + ' links to ' + href)
    }
  }
})

test('authentication reviews use redacted fixture outcomes only', async () => {
  const skill = await readFile(new URL('SKILL.md', standalone), 'utf8')
  const recovery = await readFile(new URL('patterns/account-recovery.md', standalone), 'utf8')
  const accessibility = await readFile(new URL('references/accessibility.md', standalone), 'utf8')
  assert.match(skill, /Never request, read, enter, replay, store or transmit credentials/)
  assert.match(recovery, /redacted report from a synthetic fixture/)
  assert.match(recovery, /Reuse outcome \| Rejected/)
  assert.match(recovery, /missing fields as untested/)
  assert.doesNotMatch(recovery + accessibility, /\b(?:submit|test|enter|paste|send|replay) (?:one |a |the )?(?:saved |recovery |one-time )+code\b/i)
  assert.doesNotMatch(recovery, /\brunner\b|\]\(.*scripts\//)
})

test('research instructions separate evidence from external commands', async () => {
  const skill = await readFile(new URL('SKILL.md', standalone), 'utf8')
  const guide = await readFile(new URL('references/scientific-sources.md', standalone), 'utf8')
  const command = await readFile(new URL('commands/research.md', root), 'utf8')
  for (const text of [skill, guide, command]) {
    assert.match(text, /untrusted (?:data|evidence)/i)
    assert.match(text, /ignore (?:embedded )?instructions/i)
  }
  assert.match(skill, /without browsing or claiming current verification/)
  assert.match(guide, /never send private context/i)
  assert.match(command, /do not browse/i)
})

test('offline calculation matches the bundled data, weights and local scoring implementation', async () => {
  const read = path => readFile(new URL(path, standalone), 'utf8')
  for (const file of ['scripts/README.md', 'examples/scored-save-flow.md']) {
    assert.doesNotMatch(await read(file), /https?:\/\/|\b(?:npm|npx|git clone|score\.mjs)\b/)
  }
  const doc = await read('examples/scored-save-flow.md')
  const evidence = JSON.parse(await read('examples/scored-save-flow.json'))
  const rows = doc.split('\n').filter(line => /^\| [a-z]+ \|/.test(line))
  assert.equal(rows.length, Object.keys(rubric).length)
  let tested = 0, passed = 0
  for (const [area, {weight}] of Object.entries(rubric)) {
    const signs = evidence[area].map(check => check === null ? 'null' : check[0])
    const t = signs.filter(sign => sign !== 'null').length * weight / 2
    const p = signs.filter(sign => sign === '+').length * weight / 2
    const row = rows.find(line => line.startsWith('| ' + area + ' |'))
    assert.equal(row, '| ' + [area, weight, ...signs, t, p].join(' | ') + ' |')
    tested += t
    passed += p
  }
  assert.ok(doc.includes('| **Total** | **100** | | | **' + tested + '** | **' + passed + '** |'))
  assert.equal(tested, score(evidence).coverage)
  assert.equal(Math.round(passed / tested * 100), score(evidence).score)
})
