// The section "Check your own page" in scripts/README.md quotes what the runner prints. These tests tie each quoted
// message to the runner's source, run the sample flow file through the runner's own validation, rebuild the two
// sample outputs from the functions that print them, and keep the links of both READMEs in step. No browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { validate } from '../scripts/audit-flow.mjs'
import { faults } from '../scripts/cli.mjs'
import { seen } from '../scripts/report.mjs'

const root = new URL('..', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const guide = read('scripts/README.md')
const anchor = 'scripts/README.md#check-your-own-page'
const heading = '## Check your own page'

// The section runs from its heading to the next heading of the same level. Fenced blocks are skipped when the
// next heading is looked for, so a line that starts with ## inside one does not end the section.
const section = (() => {
  const start = guide.indexOf('\n' + heading + '\n')
  assert.ok(start >= 0, 'scripts/README.md needs the heading ' + heading)
  const rest = guide.slice(start + heading.length + 2)
  let fenced = false, length = rest.length, at = 0
  for (const line of rest.split('\n')) {
    if (line.trimStart().startsWith('```')) fenced = !fenced
    else if (!fenced && line.startsWith('## ')) { length = at; break }
    at += line.length + 1
  }
  return rest.slice(0, length)
})()
// A block inside a list item is indented with the item. The indent is taken off each of its lines.
const blocks = language => [...section.matchAll(new RegExp('^( *)```' + language + '\\n([\\s\\S]*?)^\\1```', 'gm'))]
  .map(([, indent, body]) => body.split('\n').map(line => line.slice(indent.length)).join('\n'))
// The rows of the first table that follows the given line: the cells of each row, without header and rule.
const rows = after => {
  const lines = section.slice(section.indexOf(after)).split('\n')
  const first = lines.findIndex(line => line.startsWith('|'))
  const table = []
  for (const line of lines.slice(first)) {
    if (!line.startsWith('|')) break
    table.push(line.slice(1, line.lastIndexOf('|')).split(' | ').map(cell => cell.trim()))
  }
  return table.slice(2)
}
// The block of release 3.1.0, where this work is listed. The heading gains its date when the release is published.
const released = () => {
  const log = read('CHANGELOG.md')
  const heading = log.match(/\n## 3\.1\.0(?: \(\d{4}-\d{2}-\d{2}\))?\n/)
  assert.ok(heading, 'CHANGELOG.md needs the heading 3.1.0')
  return log.slice(heading.index + 1, log.indexOf('\n## ', heading.index + 1))
}
const count = (text, part) => text.split(part).length - 1

test('the section sits between the clone steps and the command table', () => {
  const order = ['## In a clone of the repository', heading, '## Commands'].map(name => guide.indexOf('\n' + name + '\n'))
  assert.ok(order.every(at => at >= 0), 'the three headings exist')
  assert.deepEqual(order, order.toSorted((a, b) => a - b))
  assert.equal(count(guide, '\n' + heading + '\n'), 1)
})

test('every message in the first-run table is one the runner can print', () => {
  const sources = ['cli.mjs', 'audit-flow.mjs', 'launch.mjs', 'report.mjs'].map(name => read('scripts/' + name)).join('\n')
  const table = rows('What a first run can print')
  assert.ok(table.length >= 12, 'the table has ' + table.length + ' rows')
  let checked = 0
  for (const [first, meaning, fix] of table) {
    assert.ok(meaning && fix, 'a row needs a meaning and a fix: ' + first)
    const spans = [...first.matchAll(/`([^`]+)`/g)].map(([, span]) => span)
    assert.ok(spans.length, 'the first column quotes a message in a code span: ' + first)
    for (const span of spans) {
      // A placeholder stands for what the runner fills in, with the quotation marks it puts around a selector or a text.
      const fixed = span.split(/"?<[^<>]+>"?/).map(part => part.trim()).filter(part => part.length >= 5)
      assert.ok(fixed.length, 'the message has a fixed part of five characters or more: ' + span)
      for (const part of fixed) {
        assert.ok(sources.includes(part), 'the runner has no text ' + JSON.stringify(part) + ', quoted as ' + span)
        checked++
      }
    }
  }
  assert.ok(checked >= 30, 'fixed parts checked: ' + checked)
  // The messages the section was written for, so a row cannot be dropped without a failing test.
  for (const message of ['does not describe the page', 'matches <N> elements when the page has loaded.',
    'elements after <timeout> ms.', 'which is outside the allowed set.', 'while it loaded.',
    'it was redirected to another origin.', 'The page did not load within', 'is not a valid selector.',
    'No scenario was run.', 'the page showed', 'Status selector must match exactly one element', 'The page wrote:',
    'The flow declares', 'could not be activated within', 'could not be filled within', 'No answer from', 'answered HTTP',
    'Unknown flow key:', 'Provide same-origin endpoint, action and status selectors',
    'Supply expected terminal text for normal, reject and lost', 'Blocked:', 'Write to the endpoint used',
    'to the endpoint, counted', 'Nothing was downloaded.'])
    assert.ok(table.some(([first]) => first.includes(message)), 'the table has no row for ' + message)
  assert.ok(table.some(row => row.join(' ').includes('--channel chrome')), 'the row on a missing browser names --channel chrome')
  assert.match(section, /Expected 1 POST to the endpoint, counted 2/)
})

test('the quickstart flow file is valid', () => {
  const [source, ...more] = blocks('json')
  assert.equal(more.length, 0, 'the section holds one JSON block')
  const config = JSON.parse(source)
  const {url, endpoint, timeout} = validate(config, {full:true})
  assert.equal(url.href, 'http://localhost:4311/')
  assert.equal(endpoint.pathname, '/save')
  assert.equal(timeout, 5000)
  assert.deepEqual(Object.keys(config), ['url', 'endpoint', 'action', 'status', 'expected'])
  assert.deepEqual([config.action, config.status], ['#save', '#status'])
  // Without the pending text the slow and double scenarios fail on a page that is correct.
  assert.deepEqual(Object.keys(config.expected).toSorted(), ['lost', 'normal', 'pending', 'reject'])
  for (const [key, value] of Object.entries(config.expected)) assert.ok(section.includes('`expected.' + key + '`'), key + ' is explained: ' + value)
})

test('the two sample outputs are what the runner builds', () => {
  const config = JSON.parse(blocks('json')[0])
  const samples = blocks('text')
  // A failed text check: the row, then what the flow file expected and what the page showed, under the reason column.
  const failed = samples.find(sample => sample.includes('FAIL'))
  assert.ok(failed, 'the section shows one failed row')
  const result = {scenario:'normal', passed:false, failure:'Terminal status text not shown',
    missed:{label:'final', expected:'Profile saved'}, states:[{label:'final', text:config.expected.normal, visible:true}]}
  assert.deepEqual(failed.trimEnd().split('\n'),
    ['  normal     FAIL      ' + result.failure, ...seen(result, 38).map(line => ' '.repeat(23) + line)])
  assert.ok(read('scripts/audit-flow.mjs').includes("'" + result.failure + "'"))
  // A flow file that does not describe the page: the lines the preflight prints for an action that matches nothing.
  const stopped = samples.find(sample => sample.includes('No scenario was run.'))
  assert.ok(stopped, 'the section shows one stopped run')
  const wrong = {...config, action:'#sav'}
  const found = {status:1, action:0, refused:[], loaded:true, redirected:false}
  assert.deepEqual(stopped.trimEnd().split('\n'), ['flow.json: the flow file does not describe the page at ' + config.url,
    ...faults(found, wrong, validate(wrong, {full:true}).timeout), 'No scenario was run.'])
  for (const sample of samples) for (const line of sample.split('\n')) assert.ok(line.length <= 80, 'over 80 columns: ' + line)
})

test('the rest of the runner guide says what changed', () => {
  assert.match(guide, /Exit codes: 0 when nothing failed, 1 when a scenario failed or axe found a violation, 2 for [^.]*a flow file that does not describe the page/)
  // The same list as the help text of the command.
  assert.ok(read('scripts/cli.mjs').includes('a flow file that does not describe the page'))
  const adapt = guide.slice(guide.indexOf('\n## Adapt to a single local POST action\n'), guide.indexOf('\n## Declare another write method'))
  assert.match(adapt, /\(#check-your-own-page\)/)
  assert.match(adapt, /Optional `timeout` sets the wait per check in ms\..*Page loads[^.]*at least 5000 ms/)
  assert.ok(read('scripts/audit-flow.mjs').includes('setDefaultNavigationTimeout(Math.max(timeout, 5000))'))
  const report = guide.slice(guide.indexOf('\n## Read the report\n'), guide.indexOf('\n## Limits\n'))
  assert.match(report, /what the flow file expected and what the page showed/)
  assert.match(report, /It copies no status text and no screenshot\./)
  assert.match(guide, /with 9 of the 12 files of this folder/)
})

test('both READMEs carry the same new links', () => {
  for (const file of ['README.md', 'README.pl.md']) {
    const text = read(file)
    assert.equal(count(text, '](docs/cases.md)'), 1, file + ' links docs/cases.md once')
    assert.equal(count(text, '](' + anchor + ')'), 1, file + ' links the new section once')
    assert.equal(count(text, 'check-your-own-page'), 1, file)
    // Both links carry the heading as it is, so the Polish page names the same place.
    assert.ok(text.includes('[Check your own page](' + anchor + ')'), file)
    // The case list follows the sentence that names the seven defects, inside the Demo section.
    const demo = text.slice(text.indexOf('\n## Demo\n'))
    const cases = demo.indexOf('](docs/cases.md)')
    assert.ok(cases > 0 && cases < demo.indexOf('\n## ', 1), file + ' has the case list in the Demo section')
    // The steps follow the list item that names the check.
    const item = text.split('\n').find(line => line.includes('](' + anchor + ')'))
    assert.ok(item.startsWith('- ') && item.includes('`npm run check -- <flow.json>`'), file)
  }
  assert.ok(existsSync(new URL('docs/cases.md', root)))
  assert.ok(read('docs/cases.md').includes('](../' + anchor + ')'), 'docs/cases.md links the same heading')
  // How GitHub turns the heading into an anchor: lower case, spaces to hyphens.
  assert.equal(heading.slice(3).toLowerCase().replaceAll(' ', '-'), anchor.split('#')[1])
})

test('the install guide names the Kimi manifest and the new section', () => {
  const install = read('docs/install.md')
  const kimi = install.slice(install.indexOf('\n### Kimi Code CLI\n'), install.indexOf('\n## Updating from 2.x\n'))
  assert.match(kimi, /Release 3\.1\.0 is the first that holds `\.kimi-plugin\/plugin\.json`\./)
  assert.match(kimi, /A plugin archive built from the tag `v3\.1\.0` or a later one contains the file/)
  assert.ok(read('tools/release-kit.mjs').includes("'.kimi-plugin'"))
  assert.match(kimi, /An install from GitHub has not been run\./)
  const manifest = JSON.parse(read('.kimi-plugin/plugin.json'))
  assert.equal(manifest.commands, undefined)
  assert.equal(manifest.skills, './skills/')
  const npm = install.slice(install.indexOf('\n### From npm\n'))
  assert.equal(count(npm, '](../' + anchor + ')'), 1)
  assert.equal(count(install, 'check-your-own-page'), 1)
})

test('the changelog lists the work under 3.1.0', () => {
  const block = released()
  for (const name of ['Added', 'Changed', 'Fixed']) assert.equal(count(block, '\n### ' + name + '\n'), 1, name)
  const part = name => block.slice(block.indexOf('\n### ' + name + '\n')).split('\n### ')[1]
  for (const text of ['`.kimi-plugin/plugin.json`', '[docs/cases.md](docs/cases.md)', 'Check your own page', '](scripts/README.md)'])
    assert.ok(part('Added').includes(text), 'Added: ' + text)
  for (const text of ['exit code 2', 'what the flow file expected and what the page showed', 'named by its selector'])
    assert.ok(part('Changed').includes(text), 'Changed: ' + text)
  assert.ok(part('Fixed').includes('at least 5000 ms'))
  // The entries that were there before stay.
  assert.ok(part('Changed').includes('Seven install lines that name GitHub were run on 2026-12-25'))
  // One heading for the release, and no block of unreleased work left above it.
  assert.equal(read('CHANGELOG.md').match(/^## 3\.1/gm).length, 1)
  assert.doesNotMatch(read('CHANGELOG.md'), /^## Unreleased/m)
  // The lead names the change a script can trip over.
  assert.match(block.split('\n### ')[0], /exit code 2, where 3\.0\.0 gave FAIL rows and exit code 1/)
})

test('the new text keeps the house rules', () => {
  const claims = /\battention\b|\bconversion\b|\bbrain\b|revenue|your app|production|staging/i
  for (const [name, text] of [['the section', section], ['docs/cases.md', read('docs/cases.md')], ['the 3.1.0 block', released()]]) {
    assert.doesNotMatch(text, /[\u2014\u2013]/, name + ' holds an em dash or an en dash')
    assert.doesNotMatch(text, claims, name)
    assert.doesNotMatch(text, /\/tmp\/|scratchpad/, name + ' holds a scratch path')
  }
  // The section sends nobody to a real system: every address in it is loopback or a name that never resolves.
  for (const [address] of section.matchAll(/https?:\/\/[^\s"`)\]>,]+/g))
    assert.match(address, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/|^https:\/\/[a-z.]+\.invalid\b|^https:\/\/github\.com\/pawelmamcarz\/neuroscience-design\//, address)
})
