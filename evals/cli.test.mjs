import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { connect } from 'node:net'
import { readFileSync } from 'node:fs'
import { mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audit, cases, validate } from '../scripts/audit-flow.mjs'
import { expectation, served } from '../scripts/cli.mjs'
import { fixture } from '../scripts/fixture.mjs'
import { installLine, launch } from '../scripts/launch.mjs'
import { axeNote, markdown, render } from '../scripts/report.mjs'
import config from './flow.json' with {type:'json'}
import outside from './flow-method.json' with {type:'json'}

const root = new URL('..', import.meta.url)
const script = name => fileURLToPath(new URL('scripts/' + name, root))
const pkg = JSON.parse(await readFile(script('package.json'), 'utf8'))

// Runs a script in its own process. Resolves with the exit code and both streams, never rejects.
// On a hosted runner GITHUB_STEP_SUMMARY is set for the whole job. It is blanked here, so these runs,
// some of them on pages that are broken on purpose, write nothing into the summary of the job that runs the tests.
const run = (file, args = [], {cwd, env} = {}) => new Promise(done =>
  execFile(process.execPath, [file, ...args], {cwd, env: {...process.env, GITHUB_STEP_SUMMARY: '', ...env}, encoding: 'utf8'},
    (error, stdout, stderr) => done({code: error ? error.code : 0, stdout, stderr})))
// The same, with a signal sent once the output holds a marker. Resolves when the process has ended,
// or with code 'alive' when it is still running five seconds after the signal.
const interrupted = (args, signal, marker, {cwd, env} = {}) => new Promise(done => {
  const child = spawn(process.execPath, [script('cli.mjs'), ...args], {cwd, env: {...process.env, GITHUB_STEP_SUMMARY: '', ...env}})
  let stdout = '', stderr = '', sent = false, timer = null
  child.stderr.on('data', chunk => { stderr += chunk })
  child.stdout.on('data', chunk => {
    stdout += chunk
    if (sent || !stdout.includes(marker)) return
    sent = true
    child.kill(signal)
    timer = setTimeout(() => { child.kill('SIGKILL'); done({code: 'alive', stdout, stderr}) }, 5000)
  })
  child.on('close', (code, by) => { clearTimeout(timer); done({code: code ?? by, stdout, stderr}) })
})
const scratch = async t => {
  const dir = await mkdtemp(join(tmpdir(), 'nd-cli-'))
  t.after(() => rm(dir, {recursive: true, force: true}))
  return dir
}
const serveFixture = async t => {
  const server = fixture().listen(0, '127.0.0.1')
  t.after(() => { server.closeAllConnections(); server.close() })
  await once(server, 'listening')
  return 'http://127.0.0.1:' + server.address().port
}
const lines = text => text.trimEnd().split('\n')

test('help states the commands and the boundary', async () => {
  const help = await run(script('cli.mjs'), ['--help'])
  assert.equal(help.code, 0)
  assert.equal(help.stderr, '')
  for (const part of ['neuroscience-design demo', 'neuroscience-design check <flow.json>', '--summary <file>',
    'loopback', 'isolated local fixture with synthetic data', 'answered by the runner', 'Same-origin GET requests reach the local server',
    'downloads nothing', 'Exit codes'])
    assert.ok(help.stdout.includes(part), part)
  // The target is never named as a deployed system.
  assert.doesNotMatch(help.stdout, /your app|production|staging/i)
  assert.ok(lines(help.stdout).every(line => line.length <= 80), 'help fits 80 columns')
  const version = await run(script('cli.mjs'), ['--version'])
  assert.deepEqual([version.code, version.stdout], [0, pkg.version + '\n'])
})

test('bad arguments exit 2 with one reason and start no browser', async t => {
  const dir = await scratch(t)
  const file = async (name, value) => {
    await writeFile(join(dir, name), typeof value === 'string' ? value : JSON.stringify(value))
    return name
  }
  const idle = createServer().listen(0, '127.0.0.1')
  await once(idle, 'listening')
  const closed = idle.address().port
  idle.close()
  await once(idle, 'close')
  const origin = await serveFixture(t)
  const bad = [
    [[], /Usage: neuroscience-design/],
    [['deploy'], /Unknown command deploy/],
    [['check'], /Name one flow file/],
    [['check', 'a.json', 'b.json'], /Name one flow file/],
    [['check', 'missing.json'], /Cannot read missing\.json/],
    [['check', await file('broken.json', '{')], /broken\.json is not valid JSON/],
    [['check', await file('list.json', [])], /must hold one JSON object/],
    [['check', 'missing.json', '--summary'], /--summary needs a file/],
    [['check', 'missing.json', '--channel'], /--channel needs/],
    [['check', 'missing.json', '--channel', 'firefox'], /--channel needs/],
    [['check', 'missing.json', '--fast'], /Unknown option --fast/],
    [['demo', 'extra'], /demo takes no file/],
    [['demo', '--summary', 'x.md'], /--summary belongs to check/],
    [['check', await file('typo.json', {...config, ingore: []})], /Unknown flow key: ingore/],
    [['check', await file('remote.json', {...config, url: 'https://example.com/'})], /loopback/],
    [['check', await file('method.json', {...config, method: 'GET'})], /method must be POST, PUT, PATCH or DELETE/],
    [['check', await file('ignore.json', {...config, ignore: 'cdn.example.invalid'})], /ignore takes a list/],
    // Every run exercises normal, reject and lost, so a flow without their texts is an invalid file, not eight failures.
    [['check', await file('bare.json', {...config, expected: undefined})], /bare\.json: Supply expected terminal text for normal, reject and lost/],
    [['check', await file('half.json', {...config, expected: {normal: 'Saved'}})], /Supply expected terminal text for normal, reject and lost/],
    [['check', await file('typed.json', {...config, expected: {...config.expected, pending: 5}})], /expected takes text/],
    // A summary that cannot be written is found before the run, not after it. Here its path is a folder.
    [['check', await file('served.json', {...config, url: origin + '/'}), '--summary', '.'], /Cannot write the summary to \. \(EISDIR\)/],
    // A valid flow whose page is not being served: a setup problem, named once, before a browser starts.
    [['check', await file('closed.json', {...config, url: 'http://127.0.0.1:' + closed + '/'})], /No answer from http:\/\/127\.0\.0\.1:\d+\/\nStart the local fixture/],
    // Something answers on the port, but not with this page.
    [['check', await file('absent.json', {...config, url: origin + '/absent'})], /\/absent answered HTTP 404\nCheck that the local fixture/]
  ]
  await Promise.all(bad.map(async ([args, pattern]) => {
    const result = await run(script('cli.mjs'), args, {cwd: dir})
    assert.equal(result.code, 2, args.join(' ') + ': ' + result.stderr)
    assert.match(result.stderr, pattern)
    assert.equal(result.stdout, '')
    // One reason, no stack trace.
    assert.doesNotMatch(result.stderr, /\n\s+at /)
  }))
  // Nothing ran, so nothing was written.
  assert.ok(!(await readdir(dir)).includes('artifacts'))
})

test('flow validation covers method, ignore and unknown keys', () => {
  const flow = {...config, url: 'http://127.0.0.1:4179/'}
  assert.equal(validate(flow).method, 'POST')
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) assert.equal(validate({...flow, method}).method, method)
  for (const method of ['GET', 'put', '', null, 1])
    assert.throws(() => validate({...flow, method}), /method must be POST, PUT, PATCH or DELETE/, String(method))
  for (const ignore of ['https://cdn.example.invalid', [1], ['cdn.example.invalid'], ['/assets'], ['file:///tmp/x'], [''], null])
    assert.throws(() => validate({...flow, ignore}), /ignore takes a list/, JSON.stringify(ignore))
  // An entry that would swallow the page or the declared endpoints would hide the thing under test.
  for (const ignore of [['http://127.0.0.1:4179'], ['http://127.0.0.1:4179/'], ['http://127.0.0.1:4179/sa'], ['http://127.0.0.1:4179/status']])
    assert.throws(() => validate({...flow, ignore}), /ignore cannot cover the page, the endpoint/, JSON.stringify(ignore))
  assert.deepEqual(validate({...flow, ignore: ['https://cdn.example.invalid', 'http://127.0.0.1:4179/metrics']}).ignore,
    ['https://cdn.example.invalid/', 'http://127.0.0.1:4179/metrics'])
  assert.throws(() => validate({...flow, colour: 'red', ingore: []}), /Unknown flow key: colour, ingore/)
  assert.throws(() => validate([]), /one JSON object/)
  assert.throws(() => validate({...flow, url: undefined}), /loopback/)
  // One scenario may run without terminal texts. A full run needs normal, reject and lost. pending is optional.
  for (const expected of [undefined, {}, {normal: 'Saved', lost: 'x'}, {normal: 'Saved', reject: 'x', lost: ''}]) {
    assert.doesNotThrow(() => validate({...flow, expected}), JSON.stringify(expected))
    assert.throws(() => validate({...flow, expected}, {full: true}), /Supply expected terminal text for normal, reject and lost/)
  }
  assert.doesNotThrow(() => validate({...flow, expected: {normal: 'Saved', reject: 'x', lost: 'y'}}, {full: true}))
  for (const expected of ['Saved', null, ['Saved'], {normal: 5}, {normal: 'Saved', pending: null}])
    assert.throws(() => validate({...flow, expected}), /expected takes text for pending, normal, reject and lost/, JSON.stringify(expected))
})

test('the install line fits the Playwright version that was found', () => {
  // The headless shell and its option arrived with Playwright 1.49. Version 1.48 knows neither.
  assert.equal(installLine('1.48.0'), 'npx playwright@1.48.0 install chromium')
  assert.equal(installLine('1.48.2'), 'npx playwright@1.48.2 install chromium')
  assert.equal(installLine('1.49.0'), 'npx playwright@1.49.0 install chromium --only-shell')
  assert.equal(installLine('1.66.0'), 'npx playwright@1.66.0 install chromium --only-shell')
  assert.equal(installLine('1.100.0'), 'npx playwright@1.100.0 install chromium --only-shell')
})

test('the fixture names a bad port in one line and exits 2', async t => {
  const taken = createServer().listen(0, '127.0.0.1')
  t.after(() => taken.close())
  await once(taken, 'listening')
  const {port} = taken.address()
  for (const file of [script('fixture.mjs'), fileURLToPath(new URL('evals/fixture.mjs', root))]) {
    for (const [arg, pattern] of [[String(port), new RegExp('^Port ' + port + ' is in use\\. Stop the other process or pass another port\\.\n$')],
      ['abc', /^Port must be a number from 0 to 65535, got abc\n$/], ['70000', /^Port must be a number from 0 to 65535, got 70000\n$/],
      ['-1', /^Port must be a number from 0 to 65535, got -1\n$/]]) {
      const result = await run(file, [arg])
      assert.deepEqual([result.code, result.stdout], [2, ''], arg + ': ' + result.stderr)
      assert.match(result.stderr, pattern)
    }
  }
})

test('the first request waits as long as it is told and words a slow answer apart from none', async t => {
  let wait = 0
  const slow = createServer((req, res) => setTimeout(() => res.end('ok'), wait)).listen(0, '127.0.0.1')
  t.after(() => { slow.closeAllConnections(); slow.close() })
  await once(slow, 'listening')
  const url = new URL('http://127.0.0.1:' + slow.address().port + '/page')
  wait = 400
  await assert.rejects(served(url, 150), error => {
    assert.match(error.message, /^No answer within 150 ms from http:\/\/127\.0\.0\.1:\d+\/page\n/)
    assert.match(error.message, /"timeout"/)
    assert.doesNotMatch(error.message, /Start the local fixture/)
    return true
  })
  // The same page with a longer wait is a page that answers.
  await served(url, 2000)
  const idle = createServer().listen(0, '127.0.0.1')
  await once(idle, 'listening')
  const closed = new URL('http://127.0.0.1:' + idle.address().port + '/')
  idle.close()
  await once(idle, 'close')
  await assert.rejects(served(closed, 2000), /^Error: No answer from http:\/\/127\.0\.0\.1:\d+\/\nStart the local fixture/)
})

test('every bundled flow file passes validation', async () => {
  const names = (await readdir(new URL('evals/', root))).filter(name => /^flow.*\.json$/.test(name))
  assert.ok(names.includes('flow-method.json') && names.length >= 4)
  for (const name of names)
    assert.doesNotThrow(() => validate(JSON.parse(readFileSync(new URL('evals/' + name, root), 'utf8'))), name)
})

test('every script runs through a symlink, as npm installs a bin', async t => {
  const dir = await scratch(t)
  const link = async name => {
    const path = join(dir, name.replace(/\.mjs$/, ''))
    await symlink(script(name), path)
    return path
  }
  assert.match(await readFile(script('cli.mjs'), 'utf8'), /^#!\/usr\/bin\/env node\n/)
  const help = await run(await link('cli.mjs'), ['--help'])
  assert.equal(help.code, 0)
  assert.match(help.stdout, /neuroscience-design check <flow\.json>/)
  const audited = await run(await link('audit-flow.mjs'), ['missing.json'], {cwd: dir})
  assert.equal(audited.code, 2)
  assert.match(audited.stderr, /Cannot read missing\.json/)
  const scored = await run(await link('score.mjs'),
    [fileURLToPath(new URL('skills/neuroscience-design/assets/example-score.json', root))])
  assert.equal(scored.code, 0)
  assert.equal(JSON.parse(scored.stdout).score, 79)
  const reported = await run(await link('report.mjs'))
  assert.notEqual(reported.code, 0)
  assert.match(reported.stderr, /Usage: node scripts\/report\.mjs/)
  const graded = await run(await link('evaluate.mjs'))
  assert.equal(graded.code, 0)
  assert.ok(Array.isArray(JSON.parse(graded.stdout)))
  const judged = await run(await link('judge.mjs'), ['--help'])
  assert.equal(judged.code, 0)
  assert.match(judged.stderr, /node scripts\/judge\.mjs/)
  // The fixture prints its port once it listens. Port 0 asks for a free one.
  for (const path of [await link('fixture.mjs'), fileURLToPath(new URL('evals/fixture.mjs', root))]) {
    const child = execFile(process.execPath, [path, '0'])
    t.after(() => child.kill())
    const [first] = await once(child.stdout, 'data')
    assert.match(String(first), /^Fixture ready on port \d+\n$/)
    child.kill()
  }
})

test('the published package holds the runner and nothing else', async () => {
  const packed = await new Promise((done, fail) => execFile('npm', ['pack', '--dry-run', '--json'],
    {cwd: fileURLToPath(new URL('scripts/', root)), encoding: 'utf8'}, (error, stdout) => error ? fail(error) : done(JSON.parse(stdout)[0])))
  assert.deepEqual(packed.files.map(f => f.path).sort(),
    ['LICENSE', 'README.md', 'audit-flow.mjs', 'cli.mjs', 'fixture.mjs', 'launch.mjs', 'main.mjs', 'package.json', 'report.mjs'])
  assert.equal(packed.name, 'neuroscience-design')
  assert.deepEqual(pkg.bin, {'neuroscience-design': 'cli.mjs'})
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.private, undefined)
  // No install script: the package downloads nothing when it is installed.
  assert.equal(pkg.scripts, undefined)
  assert.equal(await readFile(script('LICENSE'), 'utf8'), await readFile(new URL('LICENSE', root), 'utf8'))
  // The repository tests one version of each. The package pins axe and takes Playwright from the project.
  const dev = JSON.parse(await readFile(new URL('package.json', root), 'utf8')).devDependencies
  assert.equal(pkg.dependencies['@axe-core/playwright'], dev['@axe-core/playwright'])
  assert.deepEqual(Object.keys(pkg.peerDependencies), ['playwright'])
  // Every file the package ships imports only files it ships, node built-ins or its declared packages.
  const found = []
  for (const {path} of packed.files.filter(f => f.path.endsWith('.mjs'))) {
    const source = await readFile(script(path), 'utf8')
    for (const [, fixed, late] of source.matchAll(/^import [^'\n]* from '([^']+)'$|\bimport\('([^']+)'\)/gm)) {
      const from = fixed ?? late
      found.push(path + ' ' + from)
      if (from.startsWith('node:')) continue
      if (from.startsWith('./')) assert.ok(packed.files.some(f => './' + f.path === from), path + ' imports ' + from)
      else assert.ok(['@axe-core/playwright'].includes(from), path + ' imports ' + from)
    }
  }
  // The scan above saw the imports it is meant to judge.
  for (const seen of ['cli.mjs ./audit-flow.mjs', 'audit-flow.mjs @axe-core/playwright', 'audit-flow.mjs ./cli.mjs', 'launch.mjs node:module'])
    assert.ok(found.includes(seen), seen)
})

test('demo verdict is read from the results, never assumed', () => {
  const row = (scenario, passed, extra = {}) => ({scenario, passed, attempts: 1, states: [{label: 'final', text: 'Saved'}], ...extra})
  const five = ['normal', 'slow', 'reject', 'lost', 'double']
  const good = five.map(s => row(s, true))
  const bad = five.map(s => s === 'double'
    ? row(s, false, {attempts: 2, failure: 'Expected 1 POST to the endpoint, counted 2'}) : row(s, true))
  assert.equal(expectation(good, bad), null)
  // Any other outcome means the demo did not show what it claims, so it must not exit 0.
  assert.match(expectation(good, good), /double-submit page passed double/)
  assert.match(expectation(bad, bad), /correct page did not pass double/)
  assert.match(expectation(good, bad.map(r => r.scenario === 'slow' ? row('slow', false) : r)), /double-submit page did not pass slow/)
  assert.match(expectation(good, bad.map(r => r.scenario === 'double' ? {...r, attempts: 1} : r)), /counted 1 write/)
  assert.match(expectation(good.map(r => r.scenario === 'lost' ? row('lost', null) : r), bad), /correct page did not pass lost/)
})

test('summary is Markdown with verdicts and reasons and no page text', () => {
  const text = markdown([
    {scenario: 'normal', passed: true, states: [{label: 'final', text: 'Secret page text'}], violations: []},
    {scenario: 'double', passed: false, failure: 'Expected 1 PUT to the endpoint, counted 2', violations: []},
    {scenario: 'back', passed: null, untested: 'Needs steps and a back declaration', violations: []},
    {scenario: 'slow', passed: false, error: 'locator.click: Timeout | exceeded\nCall log:\n  - <button>Secret</button>'},
    {scenario: 'reject', passed: true, violations: [{id: 'label', count: 2}, {id: 'color-contrast', count: 1}]}
  ], {source: 'flows/save`draft.json', url: 'http://127.0.0.1:4179/', chromium: '160.0', playwright: '1.66.0', version: '3.0.0'})
  // A scenario that passed on a page with axe violations still fails the run, so the heading says so.
  assert.match(text, /^## Recovery checks: 2 passed, 2 failed, 1 untested, 1 with axe violations\n\n\*\*axe violations in 1 scenario: color-contrast, label\. They fail the run\.\*\*\n/)
  for (const row of ['| normal | pass | |', '| double | **FAIL** | Expected 1 PUT to the endpoint, counted 2 |',
    '| back | untested | Needs steps and a back declaration |', '| slow | **FAIL** | Error: locator.click: Timeout \\| exceeded |',
    '| reject | pass | axe: label, color-contrast |'])
    assert.ok(text.includes(row + '\n'), row)
  assert.ok(text.includes("Flow `flows/save'draft.json` on `http://127.0.0.1:4179/`. "))
  assert.ok(text.includes('Chromium 160.0, Playwright 1.66.0, neuroscience-design 3.0.0.'))
  assert.ok(text.includes('Untested means not exercised, not passed.'))
  assert.match(text, /loopback/)
  assert.match(text, /answered by the runner/)
  assert.doesNotMatch(text, /Secret|Call log|your app|production|staging/i)
  assert.ok(text.endsWith('\n'))
  // Without a violation the heading and the text are as before.
  const clean = [{scenario: 'normal', passed: true, violations: []}, {scenario: 'back', passed: null, untested: 'x', violations: []}]
  assert.match(markdown(clean), /^## Recovery checks: 1 passed, 0 failed, 1 untested\n\nThe page was loaded/)
  assert.equal(axeNote(clean), '')
  const flagged = [...clean, {scenario: 'slow', passed: true, violations: [{id: 'image-alt', count: 1}]},
    {scenario: 'double', passed: false, failure: 'x', violations: [{id: 'image-alt', count: 1}, {id: 'label', count: 1}]}]
  assert.equal(axeNote(flagged), 'axe violations in 2 scenarios: image-alt, label. They fail the run.')
  // The static report says it next to its own counts.
  assert.match(render(flagged), /2 pass, 1 fail, 1 untested of 4 scenarios\. axe violations in 2 scenarios: image-alt, label\. They fail the run\.<\/p>/)
  assert.match(render(clean), /1 pass, 0 fail, 1 untested of 2 scenarios\.<\/p>/)
})

test('a browser that goes away during a scenario leaves no proxy listening', async t => {
  let browser = null
  // The browser is closed while the page is being fetched, so the scenario holds an open context at that moment.
  const server = fixture().on('request', () => setImmediate(() => browser.close())).listen(0, '127.0.0.1')
  t.after(() => { server.closeAllConnections(); server.close() })
  await once(server, 'listening')
  ;({browser} = await launch())
  t.after(() => browser.close())
  let proxy = null
  const open = browser.newContext.bind(browser)
  browser.newContext = options => {
    proxy = new URL(options.proxy.server)
    return open(options)
  }
  await assert.rejects(audit(browser, {...config, url: 'http://127.0.0.1:' + server.address().port + '/'}, 'slow'))
  assert.equal(proxy.hostname, '127.0.0.1')
  const outcome = await new Promise(done => connect(Number(proxy.port), '127.0.0.1')
    .once('connect', function () { this.destroy(); done('listening') }).once('error', error => done(error.code)))
  assert.equal(outcome, 'ECONNREFUSED')
})

test('method and ignore', async t => {
  const origin = await serveFixture(t)
  const {browser} = await launch()
  t.after(() => browser.close())
  const flow = {...outside, url: origin + '/outside'}
  // A short wait for the runs that cannot reach their terminal text.
  const {method, ignore, ...plain} = {...flow, timeout: 400}
  assert.equal(method, 'PUT')

  await t.test('a page that saves by PUT and loads outside resources fails without them', async () => {
    const before = await audit(browser, plain, 'normal')
    assert.equal(before.passed, false)
    // Stylesheet, script and beacon to other origins, and a PUT where the flow declares a POST.
    // The fifth is axe: its scan asks for a stylesheet of another origin once more.
    assert.equal(before.failure, 'Write to the endpoint used PUT, the flow declares POST')
    assert.deepEqual([before.blocked, before.attempts, before.writes, before.ignored], [5, 0, 0, undefined])
    assert.deepEqual(before.refused, ['https://cdn.example.invalid', 'https://stats.example.invalid'])
    const half = await audit(browser, {...plain, method}, 'normal')
    assert.equal(half.failure, 'Blocked 4 requests outside the allowed set')
    assert.deepEqual([half.attempts, half.writes], [1, 1])
    // One of the two declarations is not enough either way.
    const other = await audit(browser, {...plain, ignore}, 'normal')
    assert.equal(other.failure, 'Write to the endpoint used PUT, the flow declares POST')
    assert.deepEqual([other.blocked, other.ignored, other.refused], [1, 4, undefined])
  })
  await t.test('the same page passes with method and ignore declared', async () => {
    for (const scenario of ['normal', 'reject', 'lost', 'double', 'keyboard']) {
      const result = await audit(browser, flow, scenario)
      assert.equal(result.passed, true, scenario + ' ' + JSON.stringify(result))
      // Three requests from the page and one from the axe scan. The lost scenario reloads the page, so the page's three come twice.
      assert.deepEqual([result.blocked, result.ignored, result.refused], [0, scenario === 'lost' ? 7 : 4, undefined], scenario)
      assert.deepEqual(result.violations, [])
    }
  })
  await t.test('reasons name the declared method', async () => {
    const page = (extra = '') => `<!doctype html><html lang="en"><title>Method test</title>
      <main><h1>Method test</h1><button id="save">Save</button><p role="status" id="status">Ready</p></main><script>
      const message = document.querySelector('#status')
      const send = () => fetch('/save', {method: 'PATCH'})
      ${extra}
      document.querySelector('#save').onclick = async () => {
        message.textContent = 'Saving…'
        try { message.textContent = (await send()).ok ? 'Saved' : 'Rejected. Correct input.' }
        catch { message.textContent = 'Outcome unknown. Check status.' }
      }</script></html>`
    const hits = []
    const server = createServer((req, res) => {
      hits.push(req.method + ' ' + req.url)
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(page(req.url === '/early' ? 'send().catch(() => {})' : ''))
    }).listen(0, '127.0.0.1')
    t.after(() => server.close())
    await once(server, 'listening')
    const local = 'http://127.0.0.1:' + server.address().port
    const patch = {...plain, method: 'PATCH', url: local + '/'}
    const double = await audit(browser, patch, 'double')
    assert.equal(double.failure, 'Expected 1 PATCH to the endpoint, counted 2')
    const early = await audit(browser, {...patch, url: local + '/early'}, 'normal')
    assert.equal(early.failure, 'Page wrote before commit')
    // No write reached the local server in any run.
    assert.ok(hits.length && hits.every(hit => hit.startsWith('GET ')), hits.join(', '))
  })
  await t.test('a write to the endpoint path that is not the declared write is named, not offered to ignore', async () => {
    const page = `<!doctype html><html lang="en"><title>Near miss</title>
      <main><h1>Near miss</h1><button id="save">Save</button><p role="status" id="status">Ready</p></main><script>
      const message = document.querySelector('#status')
      const how = new URLSearchParams(location.search)
      document.querySelector('#save').onclick = async () => {
        try { message.textContent = (await fetch('/save' + (how.get('query') ?? ''), {method: how.get('method')})).ok ? 'Saved' : 'Rejected. Correct input.' }
        catch { message.textContent = 'Outcome unknown. Check status.' }
      }</script></html>`
    const hits = []
    const server = createServer((req, res) => {
      hits.push(req.method + ' ' + req.url)
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(page)
    }).listen(0, '127.0.0.1')
    t.after(() => server.close())
    await once(server, 'listening')
    const local = 'http://127.0.0.1:' + server.address().port
    const base = {...plain, url: local + '/?method=POST&query=' + encodeURIComponent('?draft=1')}
    const query = 'Write to the endpoint path used another query string than the flow declares'
    const extra = await audit(browser, base, 'normal')
    // The reason names the cause. The query string itself is not copied, and nothing is listed for ignore.
    assert.deepEqual([extra.failure, extra.refused, extra.blocked, extra.attempts], [query, undefined, 1, 0])
    assert.doesNotMatch(JSON.stringify(extra), /draft/)
    // An ignore entry cannot swallow the write under test. The reason stays.
    const swallowed = await audit(browser, {...base, ignore: [local + '/save?']}, 'normal')
    assert.deepEqual([swallowed.failure, swallowed.ignored, swallowed.blocked], [query, 0, 1])
    // The other way round: the flow declares a query and the page sends none.
    const missing = await audit(browser, {...base, url: local + '/?method=POST', endpoint: '/save?v=2'}, 'normal')
    assert.equal(missing.failure, query)
    // The browser sends a lower-case patch as it is written, and a server reads that as another method.
    const lower = await audit(browser, {...base, url: local + '/?method=patch', method: 'PATCH'}, 'normal')
    assert.deepEqual([lower.failure, lower.refused], ['Write to the endpoint used patch, the flow declares PATCH', undefined])
    assert.ok(hits.length && hits.every(hit => hit.startsWith('GET ')), hits.join(', '))
  })
  await t.test('ignored requests are dropped, counted apart and never forwarded', async () => {
    const seen = []
    const other = createServer((req, res) => { seen.push(req.method + ' ' + req.url); res.end('x') }).listen(0, '127.0.0.1')
    t.after(() => other.close())
    await once(other, 'listening')
    const away = 'http://127.0.0.1:' + other.address().port
    const page = `<!doctype html><html lang="en"><title>Ignore test</title>
      <main><h1>Ignore test</h1><img src="/hop" alt=""><img src="/secure" alt=""><img src="${away}/pixel?x=1" alt="">
      <button id="save">Save</button><p role="status" id="status">Ready</p></main><script>
      fetch('/metrics/load', {method: 'POST'}).catch(() => {})
      const message = document.querySelector('#status')
      document.querySelector('#save').onclick = async () => {
        try { message.textContent = (await fetch('/save', {method: 'POST'})).ok ? 'Saved' : 'Rejected. Correct input.' }
        catch { message.textContent = 'Outcome unknown. Check status.' }
      }</script></html>`
    const hits = []
    const server = createServer((req, res) => {
      hits.push(req.method + ' ' + req.url)
      if (req.url === '/hop') return res.writeHead(302, {Location: away + '/pixel?hop=1'}).end()
      // A reserved name that never resolves. The hop ends at the runner's proxy before any lookup.
      if (req.url === '/secure') return res.writeHead(302, {Location: 'https://hop.example.invalid/pixel'}).end()
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(page)
    }).listen(0, '127.0.0.1')
    t.after(() => server.close())
    await once(server, 'listening')
    const local = 'http://127.0.0.1:' + server.address().port
    const base = {...plain, url: local + '/'}
    // Undeclared: the image, both redirect hops and the same-origin beacon each fail the run.
    const strict = await audit(browser, base, 'normal')
    assert.equal(strict.failure, 'Blocked 4 requests outside the allowed set')
    assert.deepEqual(strict.refused, ['POST /metrics/load', 'https://hop.example.invalid', away].sort())
    // An origin entry covers the image and a hop to that origin. A prefix entry covers the same-origin beacon.
    const loose = await audit(browser, {...base, ignore: [away, local + '/metrics/', 'https://hop.example.invalid']}, 'normal')
    assert.equal(loose.passed, true, JSON.stringify(loose))
    assert.deepEqual([loose.blocked, loose.ignored, loose.attempts, loose.writes], [0, 4, 1, 1])
    // A prefix covers only URLs that start with it. An HTTPS hop shows no path, so a prefix with a path cannot cover it.
    const narrow = await audit(browser, {...base, ignore: [away + '/pixel?x', local + '/metrics/', 'https://hop.example.invalid/pixel']}, 'normal')
    assert.equal(narrow.failure, 'Blocked 2 requests outside the allowed set')
    assert.deepEqual([narrow.ignored, narrow.refused], [2, ['https://hop.example.invalid', away].sort()])
    assert.deepEqual(seen, [])
    assert.ok(hits.every(hit => hit.startsWith('GET ')), hits.join(', '))
  })
})

// Each subtest starts its own process and browser. Three at a time keeps the timed scenarios steady.
test('command line runs', {concurrency: 3}, async t => {
  const origin = await serveFixture(t)
  const dir = await scratch(t)
  const flowFile = async (name, flow) => {
    await writeFile(join(dir, name), JSON.stringify(flow))
    return name
  }
  const runs = []
  const checked = async (args, env) => {
    const cwd = await mkdtemp(join(dir, 'run-'))
    const result = await run(script('cli.mjs'), ['check', ...args.map(a => a.endsWith('.json') ? join(dir, a) : a)], {cwd, env})
    return {...result, cwd, rows: lines(result.stdout)}
  }

  runs.push(t.test('demo shows the duplicate write and exits 0', async () => {
    const cwd = await mkdtemp(join(dir, 'demo-'))
    const demo = await run(script('cli.mjs'), ['demo'], {cwd})
    assert.equal(demo.code, 0, demo.stdout + demo.stderr)
    assert.equal(demo.stderr, '')
    const rows = lines(demo.stdout)
    for (const scenario of ['normal', 'slow', 'reject', 'lost'])
      assert.equal(rows.filter(row => new RegExp('^  ' + scenario + ' .* pass +pass$').test(row)).length, 1, scenario)
    assert.equal(rows.filter(row => /^  double .* pass +FAIL$/.test(row)).length, 1)
    assert.ok(rows.includes('  Expected 1 POST to the endpoint, counted 2'))
    assert.ok(rows.some(row => /^Verdict: /.test(row)))
    assert.match(rows.at(-1), /answered by the runner/)
    assert.match(demo.stdout, /loopback/)
    assert.match(demo.stdout, /synthetic data/)
    assert.doesNotMatch(demo.stdout, /your app|production|staging/i)
    assert.ok(rows.every(row => row.length <= 80), 'demo output fits 80 columns')
    // The demo writes no files.
    assert.deepEqual(await readdir(cwd), [])
  }))

  runs.push(t.test('check exits 0, lists every scenario and writes the report and both summaries', async () => {
    const step = join(dir, 'step-summary.md')
    await writeFile(step, 'Earlier step\n')
    const ok = await checked([await flowFile('ok.json', {...config, url: origin + '/'}), '--summary', 'out/summary.md'],
      {GITHUB_STEP_SUMMARY: step})
    assert.equal(ok.code, 0, ok.stdout + ok.stderr)
    for (const scenario of cases)
      assert.equal(ok.rows.filter(row => row.startsWith('  ' + scenario + ' ')).length, 1, scenario)
    assert.ok(ok.rows.includes('  back       untested  Needs steps and a back declaration'))
    assert.ok(ok.rows.includes('8 passed, 0 failed, 7 untested. Untested is not a pass.'))
    assert.match(ok.stdout, /answered by the runner/)
    // The last line is the report folder, as before.
    const report = ok.rows.at(-1)
    assert.ok(report.startsWith(join(ok.cwd, 'artifacts')), report)
    const files = await readdir(report)
    for (const name of ['report.json', 'report.html', 'normal-final.png']) assert.ok(files.includes(name), name)
    assert.equal(JSON.parse(await readFile(join(report, 'report.json'), 'utf8')).length, cases.length)
    const summary = await readFile(join(ok.cwd, 'out/summary.md'), 'utf8')
    assert.match(summary, /^## Recovery checks: 8 passed, 0 failed, 7 untested\n/)
    assert.ok(summary.includes('| double | pass | |\n'))
    assert.ok(summary.includes('ok.json`'))
    // The step summary is appended to, not replaced.
    assert.equal(await readFile(step, 'utf8'), 'Earlier step\n' + summary)
  }))

  runs.push(t.test('check exits 1 on a failed scenario and names the reason', async () => {
    // The job summary cannot be written here: its path is a folder. That is said after the run and keeps exit code 1.
    const failed = await checked([await flowFile('broken.json', {...config, url: origin + '/broken'}), '--summary', 'summary.md'],
      {GITHUB_STEP_SUMMARY: dir})
    assert.equal(failed.code, 1, failed.stdout + failed.stderr)
    assert.ok(failed.rows.includes('  double     FAIL      Expected 1 POST to the endpoint, counted 2'))
    assert.ok(failed.rows.includes('7 passed, 1 failed, 7 untested. Untested is not a pass.'))
    assert.ok(!failed.rows.some(row => row.startsWith('axe violations')))
    assert.ok((await readFile(join(failed.cwd, 'summary.md'), 'utf8'))
      .includes('| double | **FAIL** | Expected 1 POST to the endpoint, counted 2 |\n'))
    assert.ok(failed.rows.at(-1).startsWith(join(failed.cwd, 'artifacts')), failed.rows.at(-1))
    assert.equal(failed.stderr, 'Could not write the summary to ' + dir + ' (EISDIR)\n')
  }))

  runs.push(t.test('a summary that cannot be written after a clean run is said last and exits 2', async () => {
    const ok = await checked([await flowFile('unwritten.json', {...config, url: origin + '/'})], {GITHUB_STEP_SUMMARY: dir})
    assert.equal(ok.code, 2, ok.stdout + ok.stderr)
    assert.ok(ok.rows.includes('8 passed, 0 failed, 7 untested. Untested is not a pass.'))
    assert.ok(ok.rows.at(-1).startsWith(join(ok.cwd, 'artifacts')), ok.rows.at(-1))
    assert.equal(ok.stderr, 'Could not write the summary to ' + dir + ' (EISDIR)\n')
  }))

  runs.push(t.test('axe violations alone fail the run and every output says so', async () => {
    // The correct Save page with one picture that has no text alternative.
    const html = (await (await fetch(origin + '/')).text())
      .replace('<main>', '<main><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">')
    const server = createServer((req, res) => res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(html)).listen(0, '127.0.0.1')
    t.after(() => { server.closeAllConnections(); server.close() })
    await once(server, 'listening')
    const axe = await checked([await flowFile('axe.json', {...config, url: 'http://127.0.0.1:' + server.address().port + '/'}), '--summary', 'axe.md'])
    assert.equal(axe.code, 1, axe.stdout + axe.stderr)
    assert.ok(axe.rows.includes('  normal     pass      axe: image-alt'))
    const counts = axe.rows.indexOf('8 passed, 0 failed, 7 untested. Untested is not a pass.')
    assert.ok(counts > 0, axe.stdout)
    assert.equal(axe.rows[counts + 1], 'axe violations in 8 scenarios: image-alt. They fail the run.')
    const summary = await readFile(join(axe.cwd, 'axe.md'), 'utf8')
    assert.match(summary, /^## Recovery checks: 8 passed, 0 failed, 7 untested, 8 with axe violations\n\n\*\*axe violations in 8 scenarios: image-alt\. They fail the run\.\*\*\n/)
    assert.ok(summary.includes('| normal | pass | axe: image-alt |\n'))
    assert.match(await readFile(join(axe.rows.at(-1), 'report.html'), 'utf8'), /8 pass, 0 fail, 7 untested of 15 scenarios\. axe violations in 8 scenarios: image-alt\. They fail the run\./)
  }))

  runs.push(t.test('a page that answers its first request late is checked, not reported as missing', async () => {
    // Slower than five seconds on the first request only, and inside the timeout the flow declares.
    let first = true
    const html = await (await fetch(origin + '/')).text()
    const server = createServer((req, res) => {
      const send = () => res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(html)
      if (first) setTimeout(send, 5300)
      else send()
      first = false
    }).listen(0, '127.0.0.1')
    t.after(() => { server.closeAllConnections(); server.close() })
    await once(server, 'listening')
    const late = await checked([await flowFile('late.json', {...config, url: 'http://127.0.0.1:' + server.address().port + '/', timeout: 8000})])
    assert.equal(late.code, 0, late.stdout + late.stderr)
    assert.ok(late.rows.includes('8 passed, 0 failed, 7 untested. Untested is not a pass.'))
  }))

  // A cancelled job gets SIGINT and then SIGTERM. A closed terminal sends SIGHUP.
  for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]])
    runs.push(t.test('check stopped by ' + signal + ' exits ' + code + ' and reports nothing', async () => {
      const cwd = await mkdtemp(join(dir, 'stop-'))
      const step = join(cwd, 'step.md')
      const flow = join(dir, await flowFile('stop-' + signal + '.json', {...config, url: origin + '/'}))
      // The signal is sent when the first scenario has been listed, so the run is under way.
      const stopped = await interrupted(['check', flow, '--summary', 'summary.md'], signal, '\n  normal ', {cwd, env: {GITHUB_STEP_SUMMARY: step}})
      assert.equal(stopped.code, code, stopped.stdout + stopped.stderr)
      assert.equal(stopped.stderr, 'Interrupted by ' + signal + '. The run did not finish, so there is no result.\n')
      assert.doesNotMatch(stopped.stdout, /FAIL|passed,|Report and screenshots|answered by the runner/)
      // No report, no summary and nothing added to the job summary.
      const written = await readdir(cwd, {recursive: true})
      assert.deepEqual(written.filter(name => /report\.|\.md$/.test(name)), [], written.join(', '))
    }))

  runs.push(t.test('demo stopped by SIGTERM exits 143 and prints no verdict', async () => {
    const cwd = await mkdtemp(join(dir, 'stop-demo-'))
    const stopped = await interrupted(['demo'], 'SIGTERM', 'synthetic data.\n', {cwd})
    assert.equal(stopped.code, 143, stopped.stdout + stopped.stderr)
    assert.equal(stopped.stderr, 'Interrupted by SIGTERM. The run did not finish, so there is no result.\n')
    assert.doesNotMatch(stopped.stdout, /FAIL|Verdict|did not behave|scenario/)
    assert.deepEqual(await readdir(cwd), [])
  }))

  runs.push(t.test('a PUT page with outside requests: fails as a POST flow, passes with method and ignore', async () => {
    const {method, ignore, ...plain} = {...outside, url: origin + '/outside'}
    // A short wait for the run that cannot reach its terminal text.
    const [before, after] = await Promise.all([
      checked([await flowFile('plain.json', {...plain, timeout: 400})]),
      checked([await flowFile('declared.json', {...plain, method, ignore})])])
    assert.equal(before.code, 1)
    assert.ok(before.rows.includes('  normal     FAIL      Write to the endpoint used PUT, the flow declares POST'))
    assert.ok(before.rows.includes('Blocked: https://cdn.example.invalid, https://stats.example.invalid'))
    assert.ok(before.rows.includes('or URL prefix under "ignore" in the flow file.'))
    assert.ok([...before.rows, ...after.rows].filter(row => !row.startsWith('Recovery checks: ') && !row.startsWith('/'))
      .every(row => row.length <= 80), 'check output fits 80 columns')
    assert.equal(after.code, 0, after.stdout + after.stderr)
    assert.ok(after.rows.includes('  normal     pass'))
    assert.ok(after.rows.includes('8 passed, 0 failed, 7 untested. Untested is not a pass.'))
    // Seven scenarios with four requests each and the lost scenario with seven.
    assert.ok(after.rows.includes('35 requests matched ignore. They were dropped and not judged.'), after.stdout)
    assert.ok(!after.rows.some(row => row.startsWith('Blocked')))
  }))

  runs.push(t.test('the earlier entry point runs the same check', async () => {
    const cwd = await mkdtemp(join(dir, 'audit-'))
    const audited = await run(script('audit-flow.mjs'), [join(dir, await flowFile('audit.json', {...config, url: origin + '/'}))], {cwd})
    assert.equal(audited.code, 0, audited.stdout + audited.stderr)
    assert.ok(lines(audited.stdout).includes('8 passed, 0 failed, 7 untested. Untested is not a pass.'))
    assert.ok((await readdir(lines(audited.stdout).at(-1))).includes('report.html'))
  }))

  runs.push(t.test('no browser: the install command is printed, nothing is downloaded, exit 2', async () => {
    const empty = await mkdtemp(join(dir, 'browsers-'))
    for (const args of [['demo'], ['check', join(dir, await flowFile('nobrowser.json', {...config, url: origin + '/'}))]]) {
      const cwd = await mkdtemp(join(dir, 'none-'))
      const result = await run(script('cli.mjs'), args, {cwd, env: {PLAYWRIGHT_BROWSERS_PATH: empty}})
      assert.equal(result.code, 2, result.stdout + result.stderr)
      assert.equal(result.stdout, '')
      assert.match(result.stderr, /\n  npx playwright@\d+\.\d+\.\d+ install chromium --only-shell\n/)
      assert.match(result.stderr, /--channel chrome/)
      assert.match(result.stderr, /Nothing was downloaded/)
      assert.doesNotMatch(result.stderr, /\n\s+at /)
      assert.deepEqual(await readdir(cwd), [])
    }
    assert.deepEqual(await readdir(empty), [])
  }))
  await Promise.all(runs)
})
