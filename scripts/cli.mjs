#!/usr/bin/env node
import { appendFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { dirname, resolve } from 'node:path'
import { audit, cases, delay, validate } from './audit-flow.mjs'
import { fixture } from './fixture.mjs'
import { launch } from './launch.mjs'
import { isMain } from './main.mjs'
import { counted, markdown, reason, render, tally, verdict } from './report.mjs'

const usage = `Usage: neuroscience-design demo
       neuroscience-design check <flow.json> [--summary <file>]

Recovery checks for one save action in a web page: what the page shows and how
many writes it sends when the answer is slow, rejected or lost, or when the
control is activated twice. A browser runs the page. No model and no key.

  demo               Run five scenarios on two bundled pages. One page sends
                     the save twice on a double click. Writes no files.
  check <flow.json>  Run the fifteen scenarios against the page a flow file
                     names: an isolated local fixture with synthetic data.
                     Writes screenshots, report.json and report.html under
                     artifacts/ in the working directory.
  --summary <file>   With check: also write the result as Markdown. When
                     GITHUB_STEP_SUMMARY is set, the same text is added there.
  --channel <name>   Use an installed browser, chrome or msedge, in place of
                     the Chromium that belongs to Playwright.
  --help, --version

Boundary. The page is loaded over HTTP on loopback only: localhost, 127.0.0.1
or [::1]. A write to the declared endpoint is answered by the runner and is
not sent on. Same-origin GET requests reach the local server. Every other
request is dropped. This is a test harness, not a network sandbox: use a
fixture that holds no real data. The tool downloads nothing. Without a
browser it prints the install command and stops.

Exit codes: 0 nothing failed, 1 a scenario failed or axe found a violation,
2 wrong usage, invalid flow file, page not served or no browser.`

function options(argv) {
  const parsed = {files: []}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') parsed.help = true
    else if (arg === '--version') parsed.version = true
    else if (arg === '--summary') {
      parsed.summary = argv[++i]
      if (!parsed.summary || parsed.summary.startsWith('--')) throw Error('--summary needs a file')
    } else if (arg === '--channel') {
      parsed.channel = argv[++i]
      if (!['chrome', 'msedge'].includes(parsed.channel)) throw Error('--channel needs chrome or msedge')
    } else if (arg.startsWith('-')) throw Error('Unknown option ' + arg)
    else parsed.files.push(arg)
  }
  return parsed
}

const row = (name, word, note = '') => ('  ' + name.padEnd(11) + word.padEnd(10) + note).trimEnd()
const word = result => verdict(result) === 'fail' ? 'FAIL' : verdict(result)
const tools = env => 'Chromium ' + env.chromium + (env.channel ? ' (installed ' + env.channel + ')' : '') + ', Playwright ' + env.playwright
const seconds = since => (Math.round((Date.now() - since) / 100) / 10).toFixed(1) + ' s'

async function check({file, summary, channel}) {
  let source = null, config = null
  try { source = await readFile(file, 'utf8') } catch { throw Error('Cannot read ' + file) }
  try { config = JSON.parse(source) } catch { throw Error(file + ' is not valid JSON') }
  let url = null
  try { ({url} = validate(config)) } catch (error) { throw Error(file + ': ' + error.message) }
  // One GET before a browser starts. A page that is not being served is a setup problem, not fifteen failed scenarios.
  // A redirect is left to the browser, which follows it on the same origin only.
  let answer = null
  try {
    answer = await fetch(url, {redirect:'manual', signal:AbortSignal.timeout(5000)})
    await answer.body?.cancel()
  } catch { throw Error('No answer from ' + url.href + '\nStart the local fixture that serves this page, then run the check again.') }
  if (answer.status >= 400)
    throw Error(url.href + ' answered HTTP ' + answer.status + '\nCheck that the local fixture on this port is the one that serves this page.')
  const started = Date.now()
  const {browser, ...env} = await launch({channel})
  const dir = resolve('artifacts', String(started))
  const results = []
  const violated = result => result.violations?.length ? 'axe: ' + result.violations.map(v => v.id).join(', ') : ''
  console.log('Recovery checks: ' + file + ' on ' + url.href)
  try {
    await mkdir(dir, {recursive:true})
    for (const scenario of cases) {
      try { results.push(await audit(browser, config, scenario, dir)) }
      catch (error) { results.push({scenario, passed:false, error:error.message}) }
      // One line as each scenario ends, so a long run shows where it is.
      console.log(row(scenario, word(results.at(-1)), [reason(results.at(-1)), violated(results.at(-1))].filter(Boolean).join('. ')))
    }
  } finally { await browser.close() }
  await writeFile(resolve(dir, 'report.json'), JSON.stringify(results, null, 2))
  await writeFile(resolve(dir, 'report.html'), render(results, {files:await readdir(dir), source:file}))
  console.log(counted(tally(results)) + '. Untested is not a pass.')
  const refused = [...new Set(results.flatMap(result => result.refused ?? []))].sort()
  if (refused.length) {
    console.log('Blocked: ' + refused.join(', '))
    console.log('A blocked request fails the run. To drop it without failing, list its origin')
    console.log('or URL prefix under "ignore" in the flow file.')
  }
  const ignored = results.reduce((sum, result) => sum + (result.ignored ?? 0), 0)
  if (ignored) console.log(ignored + ' requests matched ignore. They were dropped and not judged.')
  console.log(tools(env) + ', ' + seconds(started) + '.')
  console.log('Every write to the endpoint was answered by the runner.')
  console.log('Same-origin GET requests reached the local server.')
  const version = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8')).version
  const text = markdown(results, {source:file, url:url.href, chromium:env.chromium, playwright:env.playwright, version})
  if (summary) {
    await mkdir(dirname(resolve(summary)), {recursive:true})
    await writeFile(summary, text)
  }
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, text)
  console.log('Report and screenshots:')
  console.log(dir)
  return results.some(result => result.passed === false || result.violations?.length) ? 1 : 0
}

const five = ['normal', 'slow', 'reject', 'lost', 'double']
const answer = {normal:'at once', slow:'after ' + delay + ' ms', reject:'with HTTP 422', lost:'not at all, after the write',
  double:'after ' + delay + ' ms, to a double click'}

// What the demo claims, checked against what the runner returned: the correct page passes all five scenarios, the
// double-submit page passes four and fails double with two writes counted. Null when that holds, else the first difference.
export function expectation(correct, broken) {
  for (const result of correct) if (result.passed !== true) return 'the correct page did not pass ' + result.scenario
  for (const result of broken) {
    if (result.scenario !== 'double') {
      if (result.passed !== true) return 'the double-submit page did not pass ' + result.scenario
    } else if (result.passed !== false) return 'the double-submit page passed double'
    else if (result.attempts !== 2)
      return 'the double-submit page failed double, but the runner counted ' + result.attempts + ' write' + (result.attempts === 1 ? '' : 's') + ', not 2'
  }
  return null
}

async function demo({channel}) {
  const started = Date.now()
  const {browser, ...env} = await launch({channel})
  console.log('Recovery checks demo. One Save button on two versions of a page, served by')
  console.log('the bundled fixture on loopback with synthetic data.\n')
  const server = fixture().listen(0, '127.0.0.1')
  let pages = null
  try {
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    const flow = path => ({url:origin + path, endpoint:'/save', action:'#save', status:'#status',
      expected:{pending:'Saving…', normal:'Saved', lost:'Outcome unknown. Check status.', reject:'Rejected. Correct input.'}})
    // The two pages run side by side. Each page runs its scenarios in order.
    pages = await Promise.all(['/', '/broken'].map(async path => {
      const results = []
      for (const scenario of five) {
        try { results.push(await audit(browser, flow(path), scenario)) }
        catch (error) { results.push({scenario, passed:false, error:error.message}) }
      }
      return results
    }))
  } finally {
    await browser.close()
    server.closeAllConnections()
    server.close()
  }
  const [correct, broken] = pages
  const line = (name, how, left, right) => ('  ' + name.padEnd(10) + how.padEnd(33) + left.padEnd(10) + right).trimEnd()
  console.log(line('scenario', 'how the runner answers the save', 'correct', 'double-submit'))
  five.forEach((scenario, index) => console.log(line(scenario, answer[scenario], word(correct[index]), word(broken[index]))))
  for (const [name, results] of [['correct', correct], ['double-submit', broken]])
    for (const result of results.filter(result => result.passed !== true))
      console.log('\n' + word(result) + ' ' + result.scenario + ' on the ' + name + ' page:\n  ' + reason(result))
  const wrong = expectation(correct, broken)
  if (wrong) {
    console.log('\nThe demo did not behave as expected: ' + wrong + '.')
    console.log(tools(env) + ', ' + seconds(started) + '.')
    return 1
  }
  const shown = results => JSON.stringify(results.at(-1).states.find(state => state.label === 'final')?.text ?? null)
  const texts = shown(correct) === shown(broken) ? 'both pages showed ' + shown(correct)
    : 'the correct page showed ' + shown(correct) + ' and the double-submit page ' + shown(broken)
  console.log('\nVerdict: after the double click ' + texts + '.')
  console.log('The correct page sent ' + correct.at(-1).attempts + ' write, the double-submit page sent ' + broken.at(-1).attempts + '.\n')
  console.log(correct.length + broken.length + ' runs in ' + seconds(started) + '. ' + tools(env) + '.')
  console.log('No model, no key. Every write was answered by the runner, not by a server.')
  return 0
}

// Returns the exit code. fallback is the flow file used when check names none.
export async function main(argv, {fallback} = {}) {
  try {
    const parsed = options(argv)
    const [command, ...files] = parsed.files
    if (parsed.help || parsed.version) {
      console.log(parsed.help ? usage : JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8')).version)
      return 0
    }
    if (!command) throw Error(usage)
    if (command === 'demo') {
      if (files.length) throw Error('demo takes no file')
      if (parsed.summary) throw Error('--summary belongs to check')
      return await demo(parsed)
    }
    if (command === 'check') {
      if (!files.length && fallback) files.push(fallback)
      if (files.length !== 1) throw Error('Name one flow file: neuroscience-design check <flow.json>')
      return await check({file:files[0], summary:parsed.summary, channel:parsed.channel})
    }
    throw Error('Unknown command ' + command + '. Run neuroscience-design --help.')
  } catch (error) {
    console.error(error.message)
    return 2
  }
}

if (isMain(import.meta.url)) process.exitCode = await main(process.argv.slice(2))
