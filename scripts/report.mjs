import { readFile, readdir, writeFile, stat } from 'node:fs/promises'
import { resolve, dirname, basename } from 'node:path'
import { isMain } from './main.mjs'

const escape = value => String(value ?? '').replace(/[&<>"']/g,
  c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c])
export const verdict = r => r.passed === true ? 'pass' : r.passed === false ? 'fail' : 'untested'
// The runner's own reason for a result that is not a pass. Only the first line of a thrown error:
// the rest can be a call log that quotes the page.
export const reason = r => r.error ? 'Error: ' + String(r.error).split('\n')[0] : r.failure ?? r.untested ?? ''
// What a failed text check compared, for the outputs that may show page text: the console and report.html.
// Empty unless the result carries missed and the status element held a text when that check read it. Else two
// strings: the text the flow file expected and the text the element held. Runs of whitespace become one space.
// Control characters and the characters that turn the writing direction become U+FFFD, so a status text cannot
// move the cursor, recolour or reorder a terminal line. Each text is cut to limit characters, counted as code
// points, so one line stays one line. Two long texts that are equal up to the cut are shown from a little before
// their first difference instead. The state is captured right after the wait for the text, so a page that was
// late by a moment can hold the expected text there: that is said, not printed as a difference.
const unsafe = /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g
export const seen = (r, limit = 40) => {
  if (!r.missed) return []
  const state = (r.states ?? []).findLast(s => s.label === r.missed.label)
  if (typeof state?.text !== 'string') return []
  const flat = value => [...String(value).replace(/\s+/g, ' ').trim().replace(unsafe, '\uFFFD')]
  const cut = (points, from = 0) => {
    const size = from ? limit - 1 : limit
    return (from ? '…' : '') + points.slice(from, from + size).join('') + (points.length > from + size ? '…' : '')
  }
  const {expected} = r.missed
  const shown = flat(state.text)
  if (typeof expected !== 'string') return ['the flow file sets no expected.' + r.missed.label + ' text', 'the page showed "' + cut(shown) + '"']
  if (state.text.trim() === expected) return ['expected "' + cut(flat(expected)) + '"', 'the page showed it only after the wait had ended']
  const wanted = flat(expected)
  const differ = wanted.findIndex((point, index) => point !== shown[index])
  const first = differ < 0 ? wanted.length : differ
  // Equal after flattening: the difference is in white space inside the text or in a replaced character.
  if (first === shown.length && wanted.length === shown.length)
    return ['expected "' + cut(wanted) + '"', 'the page showed it with other invisible characters']
  // The first difference lies behind the cut: start both windows at the same place, so they line up.
  const from = first >= limit ? first - Math.floor((limit - 1) / 2) : 0
  return ['expected "' + cut(wanted, from) + '"', 'the page showed "' + cut(shown, from) + '"']
}
export const tally = results => {
  const counts = {pass:0, fail:0, untested:0}
  for (const r of results) counts[verdict(r)]++
  return counts
}
// One wording for the counts in every output. Untested is counted apart and never added to the passes.
export const counted = ({pass, fail, untested}) => pass + ' passed, ' + fail + ' failed, ' + untested + ' untested'
// A scenario can pass and still end on a page where axe found violations, and those fail the run.
// One sentence for every output, so a count of 0 failed is never the last word on such a run. Empty without violations.
const flagged = results => results.filter(r => r.violations?.length)
export const axeNote = results => {
  const hit = flagged(results)
  if (!hit.length) return ''
  const rules = [...new Set(hit.flatMap(r => r.violations.map(v => String(v.id))))].sort()
  return 'axe violations in ' + hit.length + ' scenario' + (hit.length === 1 ? '' : 's') + ': ' + rules.join(', ') + '. They fail the run.'
}
const tri = value => value === true ? 'yes' : value === false ? 'no' : 'untested'
const count = value => Number.isFinite(value) ? String(value) : 'n/a'
const list = items => items.length ? '<ul>' + items.map(i => '<li>' + i + '</li>').join('') + '</ul>' : ''

function detail(r, files) {
  const parts = []
  const note = r.error ? 'Error: ' + r.error : r.failure ?? r.untested
  if (note) parts.push('<p>' + escape(note) + '</p>')
  const compared = seen(r)
  if (compared.length) parts.push('<p>' + escape(compared[0][0].toUpperCase() + compared[0].slice(1) + ', ' + compared[1] + '.') + '</p>')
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
  if (r.ignored !== undefined) parts.push('<p>Requests that matched ignore: ' + count(r.ignored) + '. Dropped, not judged.</p>')
  if (r.refused?.length) parts.push('<p>Blocked: ' + r.refused.map(escape).join(', ') + '</p>')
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
  const counts = tally(results)
  const axe = axeNote(results)
  const scan = r => r.scanned === false || !r.violations ? 'not scanned'
    : r.violations.length + ' violations, ' + count(r.incomplete) + ' incomplete'
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Flow audit report</title>
<style>body{font:1rem/1.5 system-ui,sans-serif;margin:2rem auto;max-width:60rem;padding:0 1rem}
table{border-collapse:collapse;margin:.5rem 0}th,td{border:1px solid;padding:.25rem .5rem;text-align:left;vertical-align:top}
caption{text-align:left;font-weight:bold}section{border-top:1px solid;margin-top:1.5rem}</style>
<main><h1>Flow audit report</h1>
${source ? '<p>Config: ' + escape(source) + '</p>' : ''}
<p>${counts.pass} pass, ${counts.fail} fail, ${counts.untested} untested of ${results.length} scenarios.${axe ? ' ' + escape(axe) : ''}</p>
<table><caption>Summary</caption><tr><th>Scenario</th><th>Result</th><th>Requests</th><th>Writes</th><th>Blocked</th><th>axe</th></tr>
${results.map(r => '<tr><td><a href="#' + escape(encodeURIComponent(r.scenario)) + '">' + escape(r.scenario) + '</a></td><td>'
  + verdict(r).toUpperCase() + '</td><td>' + count(r.attempts) + '</td><td>' + count(r.writes) + '</td><td>'
  + count(r.blocked) + '</td><td>' + escape(scan(r)) + '</td></tr>').join('\n')}</table>
${results.map(r => '<section id="' + escape(encodeURIComponent(r.scenario)) + '"><h2>' + escape(r.scenario) + ': '
  + verdict(r).toUpperCase() + '</h2>' + detail(r, files) + '</section>').join('\n')}
<section><h2>Limits</h2><p>Requests are intercepted writes to the endpoint, POSTs unless the flow declares another method.
Writes are simulated. Blocked counts requests outside the allowed set,
including redirect hops to another origin and endpoint writes before the commit action.
Requests that match the flow's ignore list are dropped as well, counted apart and not judged. Untested means not exercised, not passed.
A matching key is what the client sent against a simulated server, not proof of deduplication. Live region results are markup facts.
The Enter result covers a bounded wait.
Automated checks cannot establish accessibility. Review incomplete axe checks, focus order and pointer targets manually.
The runner is a test harness, not a network sandbox. Screenshots and text may contain visible data. Redact before sharing.</p></section>
</main></html>
`
}

// The same result as Markdown, for a pull request or a job summary. It holds scenario names, verdicts, the runner's
// reasons and axe rule ids. It holds no status text and no screenshot, so nothing the page displayed is copied into it.
export function markdown(results, {source = '', url = '', chromium = '', playwright = '', version = ''} = {}) {
  if (!Array.isArray(results) || results.some(r => !r || typeof r !== 'object')) throw Error('Expected an array of scenario results')
  const cell = value => String(value).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ').replace(/[<>&]/g,
    c => ({'<':'&lt;', '>':'&gt;', '&':'&amp;'})[c])
  // A code span shows its text as it is, so only what would end the span is replaced.
  const code = value => '`' + String(value).replace(/[\r\n]+/g, ' ').replace(/`/g, "'") + '`'
  const word = {pass:'pass', fail:'**FAIL**', untested:'untested'}
  const rows = results.map(r => {
    const notes = [reason(r), r.violations?.length ? 'axe: ' + r.violations.map(v => v.id).join(', ') : ''].filter(Boolean)
    return '| ' + cell(r.scenario) + ' | ' + word[verdict(r)] + ' |' + (notes.length ? ' ' + cell(notes.join('. ')) + ' |' : ' |')
  })
  const tools = [chromium && 'Chromium ' + chromium, playwright && 'Playwright ' + playwright,
    version && 'neuroscience-design ' + version].filter(Boolean).join(', ')
  const axe = axeNote(results)
  // The heading is what a job summary shows first. With violations it must not read as a clean run.
  return ['## Recovery checks: ' + counted(tally(results)) + (axe ? ', ' + flagged(results).length + ' with axe violations' : ''), '',
    ...(axe ? ['**' + cell(axe) + '**', ''] : []),
    (source ? 'Flow ' + code(source) + (url ? ' on ' + code(url) : '') + '. ' : '')
      + 'The page was loaded over HTTP on loopback. Every write to the endpoint was answered by the runner. '
      + 'Same-origin GET requests reached the local server.', '',
    '| Scenario | Result | Reason |', '| --- | --- | --- |', ...rows, '',
    'Untested means not exercised, not passed.' + (tools ? ' ' + tools + '.' : ''), ''].join('\n')
}

if (isMain(import.meta.url)) {
  if (!process.argv[2]) throw Error('Usage: node scripts/report.mjs artifacts/<timestamp>/report.json')
  let file = resolve(process.argv[2])
  if ((await stat(file)).isDirectory()) file = resolve(file, 'report.json')
  const results = JSON.parse(await readFile(file,'utf8'))
  const target = resolve(dirname(file), 'report.html')
  await writeFile(target, render(results, {files:await readdir(dirname(file))}))
  console.log(target)
}
