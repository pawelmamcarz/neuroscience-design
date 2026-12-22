import { readFile, readdir, writeFile, stat } from 'node:fs/promises'
import { resolve, dirname, basename } from 'node:path'
import { pathToFileURL } from 'node:url'

const escape = value => String(value ?? '').replace(/[&<>"']/g,
  c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c])
const verdict = r => r.passed === true ? 'pass' : r.passed === false ? 'fail' : 'untested'
const tri = value => value === true ? 'yes' : value === false ? 'no' : 'untested'
const count = value => Number.isFinite(value) ? String(value) : 'n/a'
const list = items => items.length ? '<ul>' + items.map(i => '<li>' + i + '</li>').join('') + '</ul>' : ''

function detail(r, files) {
  const parts = []
  const note = r.error ? 'Error: ' + r.error : r.failure ?? r.untested
  if (note) parts.push('<p>' + escape(note) + '</p>')
  const facts = [['reconciled after reload', r.reconciled], ['preserved on back and forward', r.preserved],
    ['restored after reload', r.restored], ['forced colors emulated', r.emulated],
    ['entered values kept after failure', r.kept],
    [(r.scenario === 'resend' ? 'resend' : 'retry') + ' action usable', r.usable],
    ['same key on resend', r.key?.same], ['same body on resend, recorded and not judged', r.key?.sameBody],
    ['load retry sent a request and showed the loaded text', r.retried],
    ['live region present before the commit', r.live?.before], ['live region rendered before the commit', r.live?.shown],
    ['same live region held the result', r.live?.persisted],
    ['that node was still a live region at the result', r.live?.stillLive]]
    .filter(([, value]) => value !== undefined && value !== null)
  // Counted over the POSTs that were seen. No row when none was seen or a body could not be read.
  const sent = Array.isArray(r.key?.sent) ? r.key.sent : []
  const keyed = sent.length && sent.every(value => typeof value === 'boolean')
    ? ['declared key sent on ' + sent.filter(Boolean).length + ' of ' + sent.length + ' observed POSTs'] : []
  parts.push(list([...facts.map(([label, value]) => escape(label) + ': ' + tri(value)), ...keyed]))
  if (r.kept === null) parts.push('<p>entered values after failure: not judged</p>')
  if (r.live) parts.push('<p>Markup fact. Not screen reader output.</p>')
  if (r.loads !== undefined) parts.push('<p>Load requests: ' + count(r.loads) + '</p>')
  if (r.entered && r.entered.status !== null) parts.push('<p>Enter pressed in ' + escape(r.entered.field) + '. Status after it: '
    + escape(r.entered.status) + '. Recorded, not judged.</p>')
  if (r.states?.length) parts.push('<table><caption>Captured status</caption><tr><th>State</th><th>Text</th><th>Visible</th></tr>'
    + r.states.map(s => '<tr><td>' + escape(s.label) + '</td><td>' + escape(s.text ?? '(missing)') + '</td><td>'
      + tri(s.visible) + '</td></tr>').join('') + '</table>')
  if (r.focusOrder) parts.push('<p>Tab sequence, recorded and not judged.</p><ol>' + r.focusOrder.map(f =>
    '<li>' + escape([f.tag + (f.id ? '#' + f.id : ''), f.role && 'role ' + f.role, f.name].filter(Boolean).join(', '))
    + '</li>').join('') + '</ol>')
  if (r.targets?.length) parts.push('<table><caption>Pointer targets, CSS px</caption><tr><th>Selector</th><th>Width</th>'
    + '<th>Height</th><th>In viewport</th><th>Covered</th><th>Under 24 by 24</th><th>Spacing exception</th></tr>'
    + r.targets.map(t => '<tr><td>' + escape(t.selector) + '</td><td>' + count(t.width) + '</td><td>' + count(t.height)
      + '</td><td>' + tri(t.inViewport) + '</td><td>' + tri(t.covered) + '</td><td>' + tri(t.belowMinimum) + '</td><td>'
      + (t.spacing === null || t.spacing === undefined ? 'n/a' : tri(t.spacing)) + '</td></tr>').join('') + '</table>'
    + (r.targets[0].viewport ? '<p>Layout viewport ' + count(r.targets[0].viewport.width) + ' by '
      + count(r.targets[0].viewport.height) + '. Horizontal scroll: ' + tri(r.targets.some(t => t.horizontalScroll)) + '.</p>' : ''))
  if (r.violations?.length) parts.push('<table><caption>axe violations</caption><tr><th>Rule</th><th>Impact</th><th>Nodes</th></tr>'
    + r.violations.map(v => '<tr><td>' + (/^https:\/\//.test(v.help ?? '')
      ? '<a rel="noopener noreferrer" href="' + escape(v.help) + '">' + escape(v.id) + '</a>' : escape(v.id))
      + '</td><td>' + escape(v.impact ?? 'n/a') + '</td><td>' + count(v.count) + '</td></tr>').join('') + '</table>')
  const shots = files.filter(f => f === basename(f) && f.startsWith(r.scenario + '-') && f.endsWith('.png')).sort()
  if (shots.length) parts.push('<p>Screenshots: ' + shots.map(f =>
    '<a href="' + escape(encodeURIComponent(f)) + '">' + escape(f.slice(r.scenario.length + 1, -4)) + '</a>').join(', ') + '</p>')
  return parts.join('')
}

export function render(results, {files = [], source = ''} = {}) {
  if (!Array.isArray(results) || results.some(r => !r || typeof r !== 'object')) throw Error('Expected an array of scenario results')
  const tally = {pass:0, fail:0, untested:0}
  for (const r of results) tally[verdict(r)]++
  const axe = r => r.scanned === false || !r.violations ? 'not scanned'
    : r.violations.length + ' violations, ' + count(r.incomplete) + ' incomplete'
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Flow audit report</title>
<style>body{font:1rem/1.5 system-ui,sans-serif;margin:2rem auto;max-width:60rem;padding:0 1rem}
table{border-collapse:collapse;margin:.5rem 0}th,td{border:1px solid;padding:.25rem .5rem;text-align:left;vertical-align:top}
caption{text-align:left;font-weight:bold}section{border-top:1px solid;margin-top:1.5rem}</style>
<main><h1>Flow audit report</h1>
${source ? '<p>Config: ' + escape(source) + '</p>' : ''}
<p>${tally.pass} pass, ${tally.fail} fail, ${tally.untested} untested of ${results.length} scenarios.</p>
<table><caption>Summary</caption><tr><th>Scenario</th><th>Result</th><th>Requests</th><th>Writes</th><th>Blocked</th><th>axe</th></tr>
${results.map(r => '<tr><td><a href="#' + escape(encodeURIComponent(r.scenario)) + '">' + escape(r.scenario) + '</a></td><td>'
  + verdict(r).toUpperCase() + '</td><td>' + count(r.attempts) + '</td><td>' + count(r.writes) + '</td><td>'
  + count(r.blocked) + '</td><td>' + escape(axe(r)) + '</td></tr>').join('\n')}</table>
${results.map(r => '<section id="' + escape(encodeURIComponent(r.scenario)) + '"><h2>' + escape(r.scenario) + ': '
  + verdict(r).toUpperCase() + '</h2>' + detail(r, files) + '</section>').join('\n')}
<section><h2>Limits</h2><p>Requests are intercepted POSTs. Writes are simulated. Blocked counts requests outside the allowed set,
including redirect hops to another origin and endpoint POSTs before the commit action. Untested means not exercised, not passed.
A matching key is what the client sent against a simulated server, not proof of deduplication. Live region results are markup facts.
The Enter result covers a bounded wait.
Automated checks cannot establish accessibility. Review incomplete axe checks, focus order and pointer targets manually.
The runner is a test harness, not a network sandbox. Screenshots and text may contain visible data. Redact before sharing.</p></section>
</main></html>
`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw Error('Usage: node scripts/report.mjs artifacts/<timestamp>/report.json')
  let file = resolve(process.argv[2])
  if ((await stat(file)).isDirectory()) file = resolve(file, 'report.json')
  const results = JSON.parse(await readFile(file,'utf8'))
  const target = resolve(dirname(file), 'report.html')
  await writeFile(target, render(results, {files:await readdir(dirname(file))}))
  console.log(target)
}
