#!/usr/bin/env node
import { appendFile, mkdir, open, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { dirname, resolve } from 'node:path'
import { audit, cases, delay, probe, validate } from './audit-flow.mjs'
import { fixture } from './fixture.mjs'
import { launch } from './launch.mjs'
import { isMain } from './main.mjs'
import { axeNote, counted, markdown, reason, render, seen, tally, verdict } from './report.mjs'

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
2 wrong usage, invalid flow file, a flow file that does not describe the page,
page not served, no browser or a summary that could not be written. A run
stopped by a signal reports no result and exits with 128 plus the signal
number.`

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

// Ctrl-C, a cancelled job and a closed terminal end the run. What ran until then is not a result: one line says so,
// no report and no summary is written, and the exit code is 128 plus the signal number. Playwright closes its
// browser on the same signals, which ends the scenario that is under way, but it ends the process on SIGINT only.
const signals = {SIGHUP:129, SIGINT:130, SIGTERM:143}
function interruptible() {
  const abort = new AbortController()
  const stop = {code:0, signal:abort.signal}
  const handlers = Object.entries(signals).map(([name, code]) => [name, () => {
    if (stop.code) return
    stop.code = code
    console.error('Interrupted by ' + name + '. The run did not finish, so there is no result.')
    abort.abort()
  }])
  for (const [name, handler] of handlers) process.on(name, handler)
  // After this a signal ends the process the usual way.
  stop.release = () => { for (const [name, handler] of handlers) process.off(name, handler) }
  return stop
}

// One GET before a browser starts. A page that is not being served is a setup problem, not fifteen failed scenarios.
// A redirect is left to the browser, which follows it on the same origin only.
// limit is the wait in ms. A page that takes the connection and answers late is worded apart from no server.
export async function served(url, limit, signal) {
  let answer = null
  try {
    answer = await fetch(url, {redirect:'manual', signal:AbortSignal.any([AbortSignal.timeout(limit), ...(signal ? [signal] : [])])})
    await answer.body?.cancel()
  } catch (error) {
    if (signal?.aborted) throw error
    if (error.name === 'TimeoutError') throw Error('No answer within ' + limit + ' ms from ' + url.href
      + '\nSomething holds the port and has not answered. If the page needs longer, set "timeout" in the flow file, up to 30000.')
    throw Error('No answer from ' + url.href + '\nStart the local fixture that serves this page, then run the check again.')
  }
  if (answer.status >= 400)
    throw Error(url.href + ' answered HTTP ' + answer.status + '\nCheck that the local fixture on this port is the one that serves this page.')
}

// Finds a summary path that cannot be written before the run, not after it. Creates the folder and leaves no file.
async function writable(path) {
  try {
    await mkdir(dirname(resolve(path)), {recursive:true})
    const existed = await stat(path).then(() => true, () => false)
    await (await open(path, 'a')).close()
    if (!existed) await rm(path)
  } catch (error) { throw Error('Cannot write the summary to ' + path + ' (' + (error.code ?? error.message) + ')') }
}

// The write methods, as the runner names a refused write to the page's own origin: the method and the path.
const wrote = entry => /^(POST|PUT|PATCH|DELETE) /.test(entry)
// The texts of a failed check go under the reason column and are cut so that a row stays inside 80 columns.
const under = ' '.repeat(23), shown = 38

// What the probe found that no scenario could get past, one line per fault and the line that says what to do.
// Empty when the flow file describes the page. The selectors are judged only on a page that loaded.
export function faults(found, config, timeout) {
  const lines = []
  const quoted = JSON.stringify
  const one = '  It must match exactly one.'
  if (found.loaded === true) {
    if (found.status === null) lines.push('  status ' + quoted(config.status) + ' is not a valid selector.')
    else if (found.status !== 1) lines.push('  status ' + quoted(config.status) + ' matches ' + found.status
      + ' elements when the page has loaded.', one)
    // With steps the action is not counted, and null then says nothing about the selector.
    if (found.action === null && !config.steps?.length) lines.push('  action ' + quoted(config.action) + ' is not a valid selector.')
    else if (found.action !== null && found.action !== 1) lines.push('  action ' + quoted(config.action) + ' matches ' + found.action
      + ' elements after ' + timeout + ' ms.', one)
    const origins = found.refused.filter(entry => !wrote(entry) && /^https?:\/\//.test(entry))
    for (const origin of origins) lines.push('  The page asked for ' + origin + ', which is outside the allowed set.')
    // The entries the flow has and the new origins, so the line can be pasted whole.
    if (origins.length) lines.push('  To drop such requests without failing, put this in the flow file:',
      '    "ignore": ' + quoted([...(config.ignore ?? []), ...origins]))
    const sent = found.refused.filter(entry => !origins.includes(entry))
    for (const entry of sent) lines.push('  The page sent ' + entry + ' while it loaded.')
    if (sent.length) lines.push("  Only GET requests to the page's own origin are let through.")
  } else if (found.redirected) lines.push('  The page did not load: it was redirected to another origin.')
  else if (/^page\.goto: Timeout /.test(found.loaded)) lines.push('  The page did not load within ' + Math.max(timeout, 5000) + ' ms.')
  else lines.push('  The page did not load: ' + found.loaded.replace(/ at http\S*$/, '').slice(0, 56))
  return lines
}

async function check({file, summary, channel}, stop) {
  let source = null, config = null
  try { source = await readFile(file, 'utf8') } catch { throw Error('Cannot read ' + file) }
  try { config = JSON.parse(source) } catch { throw Error(file + ' is not valid JSON') }
  let url = null, timeout = null, endpoint = null, method = null
  try { ({url, timeout, endpoint, method} = validate(config, {full:true})) } catch (error) { throw Error(file + ': ' + error.message) }
  if (summary) await writable(summary)
  // The wait is the flow's own timeout and never under five seconds.
  await served(url, Math.max(timeout, 5000), stop.signal)
  const started = Date.now()
  const {browser, ...env} = await launch({channel})
  const dir = resolve('artifacts', String(started))
  const results = []
  const violated = result => result.violations?.length ? 'axe: ' + result.violations.map(v => v.id).join(', ') : ''
  try {
    // One look at the page before the scenarios. A flow file that does not describe the page would fail every one of
    // them the same way, so it is said once, as a setup problem, and nothing is run or written.
    const wrong = stop.code ? [] : faults(await probe(browser, config), config, timeout)
    if (wrong.length && !stop.code)
      throw Error([file + ': the flow file does not describe the page at ' + url.href, ...wrong, 'No scenario was run.'].join('\n'))
    if (!stop.code) {
      console.log('Recovery checks: ' + file + ' on ' + url.href)
      await mkdir(dir, {recursive:true})
    }
    for (const scenario of cases) {
      if (stop.code) break
      try { results.push(await audit(browser, config, scenario, dir)) }
      catch (error) { results.push({scenario, passed:false, error:error.message}) }
      // A scenario cut short by a signal has no result. Its error is the closed browser, not the page.
      if (stop.code) break
      // One line as each scenario ends, so a long run shows where it is.
      console.log(row(scenario, word(results.at(-1)), [reason(results.at(-1)), violated(results.at(-1))].filter(Boolean).join('. ')))
      // Under a failed text check: what the flow file expected and what the page showed. Console only.
      for (const text of seen(results.at(-1), shown)) console.log(under + text)
    }
  } finally { await browser.close() }
  if (stop.code) return stop.code
  stop.release()
  await writeFile(resolve(dir, 'report.json'), JSON.stringify(results, null, 2))
  await writeFile(resolve(dir, 'report.html'), render(results, {files:await readdir(dir), source:file}))
  console.log(counted(tally(results)) + '. Untested is not a pass.')
  if (axeNote(results)) console.log(axeNote(results))
  const refused = [...new Set(results.flatMap(result => result.refused ?? []))].sort()
  // A write to the page's own origin that missed the endpoint is most often the save itself under another path,
  // so the declared endpoint is named next to it. Anything else gets the advice on ignore.
  const written = refused.filter(wrote), other = refused.filter(entry => !wrote(entry))
  if (written.length) {
    console.log('The page wrote: ' + written.join(', '))
    console.log('The flow declares ' + method + ' ' + endpoint.pathname + endpoint.search + ' as the endpoint.')
    console.log('If the first is the save under test, set "endpoint" to its path.')
    console.log('If not, list its URL under "ignore".')
  }
  if (other.length) {
    console.log('Blocked: ' + other.join(', '))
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
  // A summary that cannot be written does not hide the run: it is said after the report folder,
  // and a run that failed keeps exit code 1.
  const unwritten = []
  const put = (path, write) => write(path, text).catch(error => unwritten.push(path + ' (' + (error.code ?? error.message) + ')'))
  if (summary) await put(summary, writeFile)
  if (process.env.GITHUB_STEP_SUMMARY) await put(process.env.GITHUB_STEP_SUMMARY, appendFile)
  console.log('Report and screenshots:')
  console.log(dir)
  for (const path of unwritten) console.error('Could not write the summary to ' + path)
  return results.some(result => result.passed === false || result.violations?.length) ? 1 : unwritten.length ? 2 : 0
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

async function demo({channel}, stop) {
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
        if (stop.code) break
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
  // Stopped by a signal: the runs that were cut short say nothing about the pages, so no table and no verdict.
  if (stop.code) return stop.code
  stop.release()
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
  const stop = interruptible()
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
      return await demo(parsed, stop)
    }
    if (command === 'check') {
      if (!files.length && fallback) files.push(fallback)
      if (files.length !== 1) throw Error('Name one flow file: neuroscience-design check <flow.json>')
      return await check({file:files[0], summary:parsed.summary, channel:parsed.channel}, stop)
    }
    throw Error('Unknown command ' + command + '. Run neuroscience-design --help.')
  } catch (error) {
    // After a signal the error is the interrupted step, and the signal has been named already.
    if (stop.code) return stop.code
    console.error(error.message)
    return 2
  } finally { stop.release() }
}

// Sets the exit code. After a signal the process ends here: nothing that is still open may keep it running.
export const finish = code => {
  if (Object.values(signals).includes(code)) process.exit(code)
  process.exitCode = code
}

if (isMain(import.meta.url)) finish(await main(process.argv.slice(2)))
