#!/usr/bin/env node
// Builds the gallery "Play the Bug" into gallery/dist: node gallery/build.mjs [--verify]
//
// The build copies the fixture pages a card plays, adds one script tag to each, runs the real runner on the real
// fixture for every card and every listed defect, and writes the lines the runner prints into the pages.
// With --verify it then plays every card of the built site in a browser, by real input and by the page's own
// button, and exits 1 when a simulated server received something the runner did not count.
import { execFile, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audit, delay, faultStatus, settle } from '../scripts/audit-flow.mjs'
import { fixture } from '../scripts/fixture.mjs'
import { launch } from '../scripts/launch.mjs'
import { isMain } from '../scripts/main.mjs'
import { reason, verdict } from '../scripts/report.mjs'
import { cards, extra, pending } from './cards.mjs'
import { hand, open, pressPlay, view } from './play.mjs'
import { serve } from './serve.mjs'

const here = name => fileURLToPath(new URL(name, import.meta.url))
export const dist = here('./dist/')
const source = name => readFile(here(name), 'utf8')
const versions = ['broken', 'fixed']
// The two clicks of the page's own double click are this far apart, in ms. The runner's double click pauses
// 40 ms after each press and each release, which puts its two clicks 80 ms apart.
const gap = 80
// Pause before each step of a play by the page's own button, in ms, so it can be followed.
const pace = 350

const escape = value => String(value).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c])
// The row the check command prints for a scenario: name, verdict, reason.
const line = result => (result.scenario.padEnd(11) + (verdict(result) === 'fail' ? 'FAIL' : verdict(result)).padEnd(10) + reason(result)).trimEnd()
const copyOf = page => 'p' + page + (page.endsWith('/') ? '' : '/')

async function pool(jobs, size, run) {
  const results = Array(jobs.length)
  let next = 0
  await Promise.all(Array.from({length: Math.min(size, jobs.length)}, async () => {
    while (next < jobs.length) {
      const index = next++
      results[index] = await run(jobs[index])
    }
  }))
  return results
}

function commit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA
  try { return execFileSync('git', ['rev-parse', 'HEAD'], {cwd: here('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim() }
  catch { return null }
}

// What a runner result says, kept for the page and for verdicts.json. No page text beyond the runner's own reason.
const summary = (page, result) => ({page, verdict: verdict(result), reason: reason(result), line: line(result),
  attempts: result.attempts ?? null, writes: result.writes ?? null})

export async function build({out = dist, browser, log = () => {}} = {}) {
  const own = browser ? null : await launch()
  browser ??= own.browser
  const server = fixture().listen(0, '127.0.0.1')
  try {
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port
    const get = async path => {
      const response = await fetch(origin + path)
      if (response.status !== 200) throw Error('The fixture answered ' + response.status + ' for ' + path)
      return response.text()
    }

    // 1. The runner, on the fixture, for every version of every card and for every listed defect.
    const jobs = [...cards.flatMap(card => versions.map(version => ({flow: card.flow, page: card[version], scenario: card.scenario}))),
      ...[...pending, extra].map(row => ({flow: row.flow, page: row.page, scenario: row.scenario}))]
    const results = await pool(jobs, 4, async job => {
      try { return await audit(browser, {...job.flow, url: origin + job.page}, job.scenario) }
      catch (error) { return {scenario: job.scenario, passed: false, error: error.message} }
    })
    const want = (result, job, passed) => {
      if (result.error || result.passed !== passed)
        throw Error('The runner did not ' + (passed ? 'pass ' : 'fail ') + job.page + ' on ' + job.scenario + ': ' + (reason(result) || verdict(result)))
    }
    const manifest = {
      repository: JSON.parse(await source('../scripts/package.json')).repository.url.replace(/^git\+|\.git$/g, ''),
      commit: commit(),
      playwright: own?.playwright ?? createRequire(import.meta.url)('playwright/package.json').version,
      chromium: browser.version(),
      cards: cards.map((card, index) => {
        const [broken, fixed] = [results[index * 2], results[index * 2 + 1]]
        want(broken, jobs[index * 2], false)
        want(fixed, jobs[index * 2 + 1], true)
        return {id: card.id, title: card.title, kind: card.kind, scenario: card.scenario, path: 'bug/' + card.id + '/', versions: {
          broken: {...summary(card.broken, broken), copy: copyOf(card.broken), facts: card.facts.runner(broken)},
          fixed: {...summary(card.fixed, fixed), copy: copyOf(card.fixed), facts: card.facts.runner(fixed)}}}
      }),
      pending: pending.map((row, index) => {
        const result = results[cards.length * 2 + index]
        want(result, row, false)
        return {scenario: row.scenario, what: row.what, ...summary(row.page, result)}
      }),
      extra: {scenario: extra.scenario, what: extra.what, ...summary(extra.page, results.at(-1))}
    }
    want(results.at(-1), extra, true)

    // 2. The pages a card plays, as the fixture serves them, with one script tag after the opening tag.
    await rm(out, {recursive: true, force: true})
    const marker = '<html lang="en">'
    const written = []
    const write = async (name, content) => {
      await mkdir(dirname(join(out, name)), {recursive: true})
      await writeFile(join(out, name), content)
      written.push(name)
    }
    for (const page of [...new Set(cards.flatMap(card => [card.broken, card.fixed]))]) {
      const html = await get(page)
      if (html.split(marker).length !== 2) throw Error('Expected one ' + marker + ' in ' + page)
      const name = copyOf(page) + 'index.html'
      await write(name, html.replace(marker, marker + '<script src="' + '../'.repeat(name.split('/').length - 1) + 'frame.js"></script>'))
    }

    // 3. The shell.
    const shared = {css: await source('./frame.css'), recent: await get('/recent'), delay, faultStatus, settle, gap, pace}
    const mark = (await source('../docs/brand/neuroscience-design.svg')).trim()
    const site = {manifest, shared, mark}
    await write('index.html', indexPage(site))
    for (const [index, card] of cards.entries()) await write(manifest.cards[index].path + 'index.html', cardPage(site, index))
    for (const name of ['shell.css', 'shell.js', 'frame.js']) await write(name, await source('./' + name))
    await write('verdicts.json', JSON.stringify(manifest, null, 2) + '\n')
    manifest.files = written.sort()
    log('Wrote ' + written.length + ' files.')
    return manifest
  } finally {
    server.closeAllConnections()
    server.close()
    await own?.browser.close()
  }
}

const labels = {broken: 'Broken on purpose', fixed: 'Fixed'}
const faults = {reject: 'Reject the next save', lost: 'Lose the next reply', load: 'Fail the next list load'}

// lede is left out where the page above the card already says it.
function cardHtml({manifest}, index, level, up, lede = true) {
  const card = cards[index], built = manifest.cards[index]
  const button = (action, text, extra = '') => '<button type="button" class="button' + (action === 'play' ? ' primary' : '')
    + '" data-do="' + action + '"' + extra + '>' + text + '</button>'
  const controls = [button('play', 'Play it for me'),
    ...card.controls.map(name => name === 'reload' ? button('reload', 'Reload both forms')
      : button('arm', faults[name], ' data-fault="' + name + '" aria-pressed="false"')),
    button('reset', 'Start over')]
  const version = (name, slot) => {
    const title = card.id + '-' + slot
    return `<section class="version ${name}" data-slot="${slot}" data-label="${labels[name]}" aria-labelledby="${title}">
        <h${level + 1} class="tag" id="${title}">${labels[name]}</h${level + 1}>
        <iframe data-slot="${slot}" data-src="${up}${built.versions[name].copy}" class="frame ${card.flow.steps ? 'tall' : 'short'}" title="${labels[name]}: ${escape(card.frame)}"></iframe>
        <dl class="result">
${card.rows.map(row => `          <div class="row" data-key="${row.key}"><dt>${escape(row.label)}</dt><dd class="value">\u2026</dd></div>`).join('\n')}
          <div class="row server"><dt>The simulated server</dt><dd><span class="value">\u2026</span><ol class="log"></ol></dd></div>
          <div class="row printed"><dt>The runner prints</dt><dd><code>${escape(built.versions[name].line)}</code></dd></div>
        </dl>
      </section>`
  }
  return `<article class="card" data-card="${card.id}">
    <header class="card-head">
      <p class="eyebrow">Bug ${index + 1} of ${cards.length} <span aria-hidden="true">\u00b7</span> ${escape(card.kind)}</p>
      <h${level} class="title">${escape(card.title)}</h${level}>
${lede ? `      <p class="lede">${escape(card.lede)}</p>
` : ''}    </header>
    <div class="how">
      <p class="hand"><strong>By hand.</strong> ${escape(card.hand)}</p>
      <div class="controls" role="group" aria-label="Controls for both versions">
        ${controls.join('\n        ')}
      </div>
    </div>
    <div class="pair" data-rows="${card.rows.length}">
      ${version('broken', 'a')}
      ${version('fixed', 'b')}
    </div>
    <p class="summary" role="status">Loading the two examples.</p>
    <p class="fix"><strong>The difference.</strong> ${escape(card.fix)}</p>
    <noscript><p class="fix">The examples need JavaScript. Without it this page still shows the line the runner prints for each version.</p></noscript>
  </article>`
}

function page({manifest, shared, mark}, {title, description, up, main, index}) {
  const card = cards[index]
  const data = {...shared, id: card.id, keys: Boolean(card.keys), server: card.server, rows: card.rows, steps: card.steps}
  const repo = manifest.repository
  const logo = mark.replace(/\s*<title>.*?<\/title>/, '').replace(/ xmlns="[^"]*"/, '')
    .replace(/width="\d+" height="\d+"/, 'class="mark" width="28" height="28" aria-hidden="true" focusable="false"')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark)}">
<link rel="stylesheet" href="${up}shell.css">
</head>
<body>
<a class="skip" href="#main">Skip to the example</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${up || './'}">${logo}<span>Play the Bug</span></a>
  <a class="source" href="${repo}">Source and install on GitHub</a>
</div></header>
<main id="main"><div class="wrap">
${main}
</div></main>
<footer class="foot"><div class="wrap">
  <p>Play the Bug is part of Neuroscience Design, an open-source skill for coding agents.</p>
  <ul>
    <li><a href="${repo}">Repository</a></li>
    <li><a href="${repo}#install">Install</a></li>
    <li><a href="${repo}/blob/main/LICENSE">Licence: MIT</a></li>
  </ul>
  ${manifest.commit ? `<p class="built">Built from commit <a href="${repo}/commit/${manifest.commit}">${manifest.commit.slice(0, 7)}</a>.</p>` : ''}
</div></footer>
<script type="application/json" id="gallery-data">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
<script src="${up}shell.js"></script>
</body>
</html>
`
}

function indexPage(site) {
  const {manifest, shared} = site
  const repo = manifest.repository
  const printed = text => '<code>' + escape(text) + '</code>'
  const main = `<section class="intro">
  <h1>Both screens say \u201cSaved\u201d. One of them saved twice.</h1>
  <p class="lede">Seven small bugs to play in the browser: a page that looks fine while something else went wrong, next to the version that gets it right. A browser check with no model and no key tells them apart.</p>
</section>
${cardHtml(site, 0, 2, '', false)}
<section class="block" aria-labelledby="all">
  <h2 id="all">Seven bugs to play</h2>
  <ol class="bugs">
${manifest.cards.map(card => `    <li><a href="${card.path}">${escape(card.title)}</a><span class="kind">${escape(card.kind)}</span>${printed(card.versions.broken.line)}</li>`).join('\n')}
  </ol>
</section>
<section class="block" aria-labelledby="later">
  <h2 id="later">Not yet playable</h2>
  <p>The fixture isolates ${manifest.pending.length} more defects. The runner fails each of them with the line below. They cannot be played here yet.</p>
  <ul class="pending">
${manifest.pending.map(row => `    <li><span class="what">${escape(row.what)}</span>${printed(row.line)}</li>`).join('\n')}
  </ul>
  <p>${escape(manifest.extra.what)} ${printed(manifest.extra.line)}</p>
</section>
<section class="block" aria-labelledby="real">
  <h2 id="real">What is real here</h2>
  <dl class="facts">
    <div><dt>The pages</dt><dd>Each example is a page of the project's test fixture, copied byte for byte with one script tag added. Inside this site that script gives the page a font, a draft store of its own and the simulated server. Anywhere else it refuses every request the page makes.</dd></div>
    <div><dt>The server</dt><dd>There is none. A save is answered inside this page after ${shared.delay} ms, the delay the runner uses when it checks a double click. The page can reject a save with HTTP 422, lose a reply after the record is stored, and fail a list load with HTTP ${shared.faultStatus}. It stores one record per key. That is an assumption of this simulation, not a fact about any backend.</dd></div>
    <div><dt>The lines</dt><dd>Every line in a dark box was printed by the runner when this site was built, against the fixture on loopback, with Playwright ${escape(manifest.playwright)} and Chromium ${escape(manifest.chromium)}. The workflow that publishes this site then plays all seven cards, by real input and by the page's own button, and publishes nothing when a simulated server received something the runner did not count. <a href="verdicts.json">The results as data</a>.</dd></div>
    <div><dt>Your browser</dt><dd>No analytics, no cookies, no request to another site: the content policy of this page forbids connections. What is typed into an example stays in the session storage of this tab and goes when the tab closes.</dd></div>
    <div><dt>Accessibility</dt><dd>The page around the examples is scanned with axe at 1280 and 390 pixels wide, with the examples left out. The examples marked Broken on purpose are broken on purpose.</dd></div>
    <div><dt>Browsers</dt><dd>The plays are verified in Chromium. Firefox and Safari have not been checked yet.</dd></div>
    <div><dt>The check</dt><dd>The runner is in the <a href="${repo}">repository</a>. In a clone with its dependencies installed, <code>npm run demo</code> runs five scenarios on the first pair and reports the same failure.</dd></div>
  </dl>
</section>`
  return page(site, {index: 0, up: '', main, title: 'Play the Bug: seven bugs behind a screen that says Saved',
    description: 'Seven small bugs to play in the browser: a page that looks fine while something else went wrong, next to the fixed version, with the line a browser check prints for each.'})
}

function cardPage(site, index) {
  const {manifest} = site
  const card = cards[index]
  const other = (offset, rel, word) => {
    const next = manifest.cards[(index + offset + cards.length) % cards.length]
    return `<a rel="${rel}" href="../../${next.path}"><span>${word}</span> ${escape(next.title)}</a>`
  }
  const main = `<nav class="crumbs" aria-label="Gallery"><a href="../../">All seven bugs</a></nav>
${cardHtml(site, index, 1, '../../')}
<nav class="pager" aria-label="Other bugs">
  ${other(-1, 'prev', 'Previous')}
  ${other(1, 'next', 'Next')}
</nav>`
  return page(site, {index, up: '../../', main, title: card.title + ' \u00b7 Play the Bug', description: card.lede + ' ' + card.fix})
}

// One message per difference between what the runner observed and what the played page showed.
export function disagreements(card, runner, played, how) {
  return versions.flatMap(version => {
    const expected = JSON.stringify(runner[version]), seen = JSON.stringify(card.facts.played(played[version]))
    return expected === seen ? []
      : [card.id + ', ' + version + ', played by ' + (how === 'hand' ? 'hand' : 'its button') + ': runner ' + expected + ', gallery ' + seen]
  })
}

// The row the check command itself prints for the first card's broken page, so the lines on the site are the
// lines the command prints and not a format of this script.
async function printedByCheck(card) {
  const dir = await mkdtemp(join(tmpdir(), 'nd-gallery-check-'))
  const server = fixture().listen(0, '127.0.0.1')
  try {
    await once(server, 'listening')
    await writeFile(join(dir, 'flow.json'), JSON.stringify({...card.flow, url: 'http://127.0.0.1:' + server.address().port + card.broken}))
    const stdout = await new Promise(done => execFile(process.execPath, [here('../scripts/cli.mjs'), 'check', 'flow.json'],
      {cwd: dir, encoding: 'utf8', env: {...process.env, GITHUB_STEP_SUMMARY: ''}}, (error, output) => done(output)))
    return stdout.split('\n').find(row => row.trimStart().startsWith(card.scenario + ' '))?.trim() ?? null
  } finally {
    server.closeAllConnections()
    server.close()
    await rm(dir, {recursive: true, force: true})
  }
}

// Plays every card of a built site and compares it with the runner results the build recorded.
export async function verify({out = dist, manifest, browser, log = () => {}} = {}) {
  manifest ??= JSON.parse(await readFile(join(out, 'verdicts.json'), 'utf8'))
  const own = browser ? null : await launch()
  browser ??= own.browser
  const site = serve(out).listen(0, '127.0.0.1')
  const problems = [], foreign = []
  let requests = 0
  try {
    await once(site, 'listening')
    const origin = 'http://127.0.0.1:' + site.address().port
    const check = printedByCheck(cards[0])
    // path is the card's own page, or the index for the first card, which is played there as well.
    const play = async (card, built, path, how) => {
      const runner = {broken: built.versions.broken.facts, fixed: built.versions.fixed.facts}
      const {page, context, requests: seen, missing} = await open(browser, origin + '/' + path)
      try {
        if (how === 'hand') await hand(page, card.steps, settle)
        else await pressPlay(page)
        const played = await view(page)
        problems.push(...disagreements(card, runner, played, how).map(text => text + (path ? '' : ' (on the index)')))
        return played
      } catch (error) {
        problems.push(card.id + ', played by ' + how + ': ' + String(error.message).split('\n')[0])
        return null
      } finally {
        requests += seen.length
        foreign.push(...seen.filter(url => !url.startsWith(origin + '/')))
        problems.push(...missing.map(text => card.id + ': ' + text.replace(origin, '')))
        await context.close()
      }
    }
    const played = await pool(cards.map((card, index) => ({card, built: manifest.cards[index]})), 3, async ({card, built}) => {
      const result = {id: card.id, runner: {broken: built.versions.broken.facts, fixed: built.versions.fixed.facts}, played: {}}
      for (const how of ['hand', 'button']) result.played[how] = await play(card, built, built.path, how)
      log('  ' + card.id.padEnd(15) + (problems.some(text => text.startsWith(card.id)) ? 'DIFFERS' : 'agrees').padEnd(9)
        + 'broken ' + JSON.stringify(result.runner.broken) + '  fixed ' + JSON.stringify(result.runner.fixed))
      return result
    })
    await play(cards[0], manifest.cards[0], '', 'button')
    const printed = await check
    if (printed !== manifest.cards[0].versions.broken.line)
      problems.push('The check command prints ' + JSON.stringify(printed) + ', the site shows ' + JSON.stringify(manifest.cards[0].versions.broken.line))
    return {problems, foreign: [...new Set(foreign)], requests, printed, cards: played}
  } finally {
    site.closeAllConnections()
    site.close()
    await own?.browser.close()
  }
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.some(arg => arg !== '--verify')) {
    console.error('Usage: node gallery/build.mjs [--verify]')
    process.exit(2)
  }
  const started = Date.now()
  const seconds = () => ((Date.now() - started) / 1000).toFixed(1) + ' s'
  let env = null
  try { env = await launch() } catch (error) {
    console.error(error.message)
    process.exit(2)
  }
  const {browser} = env
  let code = 0
  try {
    const manifest = await build({browser})
    console.log('Play the Bug. ' + manifest.cards.length + ' cards, each line printed by the runner on the bundled fixture.\n')
    for (const card of manifest.cards) for (const version of versions)
      console.log('  ' + (version === 'broken' ? card.id : '').padEnd(15) + version.padEnd(8) + card.versions[version].line)
    console.log('\nNot yet playable: ' + manifest.pending.length + ' defects listed with their line.')
    console.log('Wrote ' + manifest.files.length + ' files to gallery/dist in ' + seconds() + '. Playwright ' + manifest.playwright + ', Chromium ' + manifest.chromium + '.')
    if (args.includes('--verify')) {
      console.log('\nVerify. Every card is played twice in the built site: by real input, and by its own button.\n')
      const report = await verify({manifest, browser, log: console.log})
      console.log('  ' + 'check prints'.padEnd(15) + (report.printed ?? 'nothing'))
      console.log('\n' + report.requests + ' requests, ' + (report.foreign.length ? report.foreign.length + ' to another origin: ' + report.foreign.join(', ') : 'none to another origin') + '.')
      for (const problem of report.problems) console.log('DIFFERS ' + problem)
      const agreed = report.cards.filter(card => !report.problems.some(text => text.startsWith(card.id))).length
      console.log(agreed + ' of ' + report.cards.length + ' cards agree with the runner. ' + seconds() + ' in all.')
      if (report.problems.length || report.foreign.length) code = 1
    }
  } catch (error) {
    console.error(error.message)
    code = 1
  } finally { await browser.close() }
  process.exitCode = code
}
