#!/usr/bin/env node
// Makes the two images the README and the repository settings use: node gallery/media.mjs [--frames <dir>]
//
//   docs/demo/hero.gif            the first card of the gallery, played one step at a time
//   docs/demo/social-preview.png  1280 by 640, for Settings > General > Social preview
//
// Every picture of a form is a screenshot of the built gallery, played with real clicks. The page's clock is
// held still between the clicks, so the two clicks of a double click can be shown as two steps. The captions that
// state a result are written from what the played page showed. The lines in the dark box are lines the demo
// command printed in this run, and the script stops when the box shows anything else or when those lines and the
// played page disagree. Nothing is written in that case.
// --frames keeps the PNG frames in a folder. Two runs on one machine give the same frames, byte for byte.
// Needs the Chromium that belongs to Playwright, and ffmpeg to join the frames. Exit codes: 0 both files written,
// 1 a check failed, 2 wrong usage, no browser or no ffmpeg.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { delay } from '../scripts/audit-flow.mjs'
import { launch } from '../scripts/launch.mjs'
import { isMain } from '../scripts/main.mjs'
import { build, disagreements } from './build.mjs'
import { cards } from './cards.mjs'
import { open, settled, view } from './play.mjs'
import { serve } from './serve.mjs'

const here = name => fileURLToPath(new URL(name, import.meta.url))
const versions = ['broken', 'fixed']
const slot = {broken: 'a', fixed: 'b'}
// Every screenshot of the gallery is taken at two device pixels per CSS pixel.
const density = 2
// For the animation the gallery is laid out 886 px wide, where one version is 380 px wide, and each screenshot
// pixel becomes one pixel of the frame. GitHub shows a README image about 830 px wide, which is close to one CSS
// pixel of the gallery per pixel on screen.
// loop is the count written into the file: how often a browser repeats the animation before it rests on the last
// frame. limit is the largest file accepted, in bytes.
const hero = {gallery: 886, version: 380, width: 820, limit: 600_000, loop: 2}
// For the still image one version is 425 px wide and shown at 1.28 times that size: two of them and a gap of 32 px
// fill the 1120 px between the margins.
const social = {gallery: 976, version: 425, width: 1280, height: 640, margin: 80, scale: 1.28}
// Seconds each frame stays, in steps of 0.04 s, which is what ffmpeg keeps for a list of still images.
// The file opens on the last frame, so a browser that does not animate shows the result.
const seconds = {poster: 0.8, idle: 2, first: 1.6, second: 2, said: 1.8, stored: 2.8, verdict: 4}
// The page clock is set to this moment and moved by hand from there.
const clock = new Date('2026-01-01T12:00:00Z')

const escape = value => String(value).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c])
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const count = (number, word) => number + ' ' + word + (number === 1 ? '' : 's')
const bytes = number => number.toLocaleString('en-US') + ' bytes'

// The four lines of the demo output the last frame shows: the failure, its reason, and the two lines of the verdict.
export function demoLines(stdout) {
  const rows = String(stdout).split('\n')
  const after = (start, name) => {
    const index = rows.findIndex(row => row.startsWith(start))
    if (index < 0 || !rows[index + 1]?.trim()) throw Error('The demo output has no ' + name + ' line and the line after it')
    return rows.slice(index, index + 2)
  }
  return [...after('FAIL double', 'FAIL double'), ...after('Verdict:', 'Verdict:')]
}

// One message for each way a picture would say something the run did not show. lines: from demoLines.
// shown: the lines the picture is meant to show, all four unless given. drawn: the text read back from the rendered
// box. played: the result panels of the played card. reason: the reason the gallery prints for the broken version.
export function differences({lines, shown = lines, drawn, played, reason}) {
  const found = []
  if (drawn !== shown.join('\n'))
    found.push('The lines drawn are not the lines the demo printed: drawn ' + JSON.stringify(drawn) + ', printed ' + JSON.stringify(shown.join('\n')))
  const sent = /^The correct page sent (\d+) write, the double-submit page sent (\d+)\.$/.exec(lines[3])
  if (!sent) found.push('The demo words its count in a way this script does not know: ' + JSON.stringify(lines[3]))
  else for (const [name, version, said] of [['double-submit', 'broken', sent[2]], ['correct', 'fixed', sent[1]]])
    if (Number(said) !== played[version].writes)
      found.push('The demo says the ' + name + ' page sent ' + said + ', the simulated server of the ' + version + ' version received ' + played[version].writes)
  const texts = versions.map(version => played[version].status)
  if (texts[0] !== texts[1] || lines[2] !== 'Verdict: after the double click both pages showed ' + JSON.stringify(texts[0]) + '.')
    found.push('The demo says ' + JSON.stringify(lines[2]) + ', the played versions showed ' + texts.map(text => JSON.stringify(text)).join(' and '))
  if (lines[1].trim() !== reason)
    found.push('The demo gives the reason ' + JSON.stringify(lines[1].trim()) + ', the gallery prints ' + JSON.stringify(reason))
  return found
}

// The two captions that state a result, written from the result panels of the played card.
export function captions(played) {
  const {broken, fixed} = played
  if (broken.status !== fixed.status)
    throw Error('The two versions did not end on the same text: ' + JSON.stringify(broken.status) + ' and ' + JSON.stringify(fixed.status))
  if (broken.records === fixed.records) throw Error('The two servers do not differ: both stored ' + count(broken.records, 'record'))
  return {said: 'Both screens say ' + broken.status + '.',
    stored: 'One server stored ' + count(broken.records, 'record') + '. The other stored ' + fixed.records + '.'}
}

// Size, delay of each frame in seconds, and loop count of a GIF file. loop is null when the file names none.
export function gifInfo(file) {
  if (!/^GIF8[79]a$/.test(file.subarray(0, 6).toString('latin1'))) throw Error('Not a GIF file')
  const table = flags => flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0
  const delays = []
  let at = 13 + table(file[10]), frames = 0, loop = null
  const blocks = () => {
    while (file[at]) at += file[at] + 1
    at++
  }
  while (at < file.length && file[at] !== 0x3b) {
    if (file[at] === 0x21) {
      if (file[at + 1] === 0xf9) delays.push(file.readUInt16LE(at + 4))
      if (file[at + 1] === 0xff && file.subarray(at + 3, at + 14).toString('latin1') === 'NETSCAPE2.0' && file[at + 15] === 1)
        loop = file.readUInt16LE(at + 16)
      at += 2
    } else if (file[at] === 0x2c) {
      frames++
      at += 11 + table(file[at + 9])
    } else throw Error('Not a GIF file: unknown block at byte ' + at)
    blocks()
  }
  return {width: file.readUInt16LE(6), height: file.readUInt16LE(8), frames, delays: delays.map(delay => delay / 100),
    seconds: delays.reduce((sum, delay) => sum + delay, 0) / 100, loop}
}

const run = (command, args, options = {}) => new Promise((done, fail) =>
  execFile(command, args, {encoding: 'utf8', maxBuffer: 1 << 26, ...options}, (error, stdout, stderr) =>
    error ? fail(Object.assign(error, {stdout, stderr})) : done(stdout)))

// What `npm run demo` prints, without the two lines npm adds. The script the command names is started directly.
async function demo() {
  const scripts = JSON.parse(await readFile(here('../package.json'), 'utf8')).scripts
  if (scripts.demo !== 'node scripts/cli.mjs demo') throw Error('npm run demo no longer starts node scripts/cli.mjs demo. The frame names that command.')
  try { return await run(process.execPath, [here('../scripts/cli.mjs'), 'demo'], {cwd: here('..')}) }
  catch (error) { throw Error('The demo command did not end with exit code 0:\n' + (error.stdout || '') + (error.stderr || error.message)) }
}

// Plays the first card by hand and photographs both versions at four moments: before a click, after the first
// click, after the second, and after the answers. Time on the page stands still between the clicks.
async function capture(browser, origin, card, {gallery, version: wide}) {
  const {context, page, requests, missing} = await open(browser, origin + '/', {width: gallery, height: 1200}, {deviceScaleFactor: density, reducedMotion: 'reduce'})
  try {
    await settled(page)
    const widths = await page.locator('.card .version').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width))
    if (widths.length !== 2 || widths.some(width => width !== wide))
      throw Error('The gallery lays a version out ' + widths.join(' and ') + ' px wide at ' + gallery + ' px, this script expects ' + wide)
    const frame = version => page.frameLocator('iframe[data-slot=' + slot[version] + ']')
    const root = version => page.locator('.version.' + version)
    const states = {}
    const shoot = async name => {
      states[name] = {}
      for (const version of versions) {
        const part = selector => root(version).locator(selector).boundingBox()
        states[name][version] = {
          png: await root(version).screenshot({animations: 'disabled'}),
          box: await root(version).boundingBox(),
          parts: {tag: await part('.tag'), status: await part('.row[data-key=status]'), server: await part('.row.server'),
            count: await part('.server .value'), button: await frame(version).locator(card.flow.action).boundingBox()}
        }
      }
    }
    const showing = async (text, when) => {
      const now = await view(page)
      for (const version of versions) if (now[version].status !== text)
        throw Error('The ' + version + ' version shows ' + JSON.stringify(now[version].status) + ' ' + when + ', expected ' + JSON.stringify(text))
      return now
    }
    const headline = (await page.locator('.intro h1').innerText()).trim()
    await shoot('idle')
    await page.clock.install({time: clock})
    await page.clock.pauseAt(new Date(clock.getTime() + 60_000))
    for (const version of versions) await frame(version).locator(card.flow.action).click()
    await showing(card.flow.expected.pending, 'after the first click')
    await shoot('first')
    // The fixed version has disabled its button by now. The click is made all the same, as a person would make it.
    for (const version of versions) await frame(version).locator(card.flow.action).click({force: true})
    await showing(card.flow.expected.pending, 'after the second click')
    await shoot('second')
    await page.clock.runFor(delay)
    const still = () => page.locator('.card[data-card]').evaluate(node => node.dataset.quiet === 'true' && node.dataset.busy === 'false')
    for (let turn = 0; turn < 100 && !await still(); turn++) await page.clock.runFor(100)
    if (!await still()) throw Error('The card did not come to rest after the answers')
    const played = await showing(card.flow.expected.normal, 'after the answers')
    await shoot('saved')
    const foreign = requests.filter(url => !url.startsWith(origin + '/'))
    if (foreign.length || missing.length) throw Error('The gallery asked for something it should not: ' + [...foreign, ...missing].join(', '))
    return {states, played, headline}
  } finally { await context.close() }
}

const image = png => 'data:image/png;base64,' + png.toString('base64')
// The colours and fonts of the gallery, so the frame around the screenshots matches them.
const tokens = async () => {
  const found = /:root \{[^}]*\}/.exec(await readFile(here('./shell.css'), 'utf8'))
  if (!found) throw Error('gallery/shell.css no longer starts with its :root block')
  return found[0]
}
const shell = (css, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`
// The lines as text of one element, so they can be read back from the rendered page and compared.
const printed = lines => `<pre class="out">${escape(lines.join('\n'))}</pre>`

// A rectangle of a version, measured from the top left corner of its screenshot.
const within = (shot, part, [x, y] = [0, 0]) => ({left: part.x - shot.box.x - x, top: part.y - shot.box.y - y,
  width: part.width + 2 * x, height: part.height + 2 * y})
// How far the outline around a marked part stands off it, sideways and upwards, in px.
const room = {button: [6, 6], status: [8, 0], server: [8, 0]}
// The screenshot of a version down to the end of the server row. The row below, with the line the runner printed
// at build time, is left out: the last frame shows what the demo command printed in this run.
const cut = shot => Math.floor((shot.parts.server.y + shot.parts.server.height - shot.box.y - 1) * density) / density

function heroPage({css, shots, mark, zone, height}) {
  const panel = version => {
    const shot = shots[version]
    const box = mark ? within(shot, shot.parts[mark], room[mark]) : null
    return `<div class="panel" style="height:${height}px">
  <div class="crop" style="height:${cut(shot)}px"><img alt="" src="${image(shot.png)}"></div>
  ${box ? `<div class="mark" style="left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px"></div>` : ''}
</div>`
  }
  return shell(`${css}
*, *::before, *::after { box-sizing: border-box }
html, body { margin: 0 }
body { width: ${hero.width}px; padding: 20px; font: 17px/1.55 var(--sans); color: var(--ink); background: var(--paper) }
.panels { display: grid; grid-template-columns: repeat(2, ${hero.version}px); gap: 20px }
.panel { position: relative; overflow: hidden; background: var(--card); border-radius: 10px }
.panel::after { content: ""; position: absolute; inset: 0; border: 1px solid var(--line); border-radius: 10px }
.crop { overflow: hidden }
.crop img { display: block; width: ${hero.version}px }
.mark { position: absolute; border: 3px solid var(--focus); border-radius: 10px }
.zone { height: 152px; margin-top: 16px; overflow: hidden }
.say { display: flex; flex-direction: column; justify-content: center; padding: 0 4px }
.say p { margin: 0 }
.step { font-size: 15px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--muted) }
.caption { margin-top: 2px; font-size: 32px; font-weight: 700; line-height: 1.2; letter-spacing: -.015em }
.note { margin-top: 8px; font-size: 15px; color: var(--muted) }
.term { padding: 16px 20px; font: 16px/1.5 var(--mono); color: var(--term-ink); background: var(--term); border-radius: 10px }
.term p, .term pre { margin: 0; font: inherit; white-space: pre }
.prompt { color: #a9b8b0 }`,
  `<div class="panels">${versions.map(panel).join('')}</div>${zone}`)
}

function socialPage({css, shots, headline, lines, logo}) {
  const px = value => Math.round(value * social.scale)
  const panel = version => {
    const shot = shots[version]
    const tag = within(shot, shot.parts.tag), rows = within(shot, shot.parts.status), end = within(shot, shot.parts.count)
    return `<div class="panel">
  <div class="crop" style="height:${px(tag.top + tag.height)}px"><img alt="" src="${image(shot.png)}"></div>
  <div class="crop" style="height:${px(end.top + end.height + 5) - px(rows.top)}px"><img alt="" src="${image(shot.png)}" style="margin-top:-${px(rows.top)}px"></div>
</div>`
  }
  const width = px(social.version)
  return shell(`${css}
*, *::before, *::after { box-sizing: border-box }
html, body { margin: 0 }
body { width: ${social.width}px; height: ${social.height}px; padding: ${social.margin}px; font: 24px/1.3 var(--sans); color: var(--ink); background: var(--paper) }
.safe { display: flex; flex-direction: column; justify-content: space-between; height: 100%; overflow: hidden }
.brand { display: flex; align-items: center; gap: 12px; font-weight: 700; letter-spacing: -.005em }
.brand img { display: block; width: 36px; height: 36px }
.claim { margin: 10px 0 0; font-size: 56px; font-weight: 700; line-height: 1.15; letter-spacing: -.02em; white-space: nowrap; overflow: hidden }
.panels { display: grid; grid-template-columns: repeat(2, ${width}px); justify-content: space-between }
.panel { position: relative; overflow: hidden; padding-bottom: 12px; background: var(--card); border-radius: ${px(10)}px }
.panel::after { content: ""; position: absolute; inset: 0; border: 1px solid var(--line); border-radius: ${px(10)}px }
.crop { overflow: hidden }
.crop img { display: block; width: ${width}px }
.term { padding: 16px 24px; color: var(--term-ink); background: var(--term); border-radius: 12px }
.term pre { margin: 0; font: 27px/1.4 var(--mono); white-space: pre }`,
  `<div class="safe">
<header><div class="brand"><img alt="" src="data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}"><span>Neuroscience Design</span></div>
<h1 class="claim">${escape(headline)}</h1></header>
<div class="panels">${versions.map(panel).join('')}</div>
<div class="term">${printed(lines)}</div>
</div>`)
}

// Draws one page and returns its screenshot and the text of the dark box. Anything cut off stops the run.
async function draw(context, html, name) {
  const page = await context.newPage()
  try {
    await page.setContent(html)
    await page.evaluate(() => Promise.all([...document.images].map(picture => picture.decode())))
    // The claim is one line. It is set in the largest whole size at which the machine's font fits the width.
    await page.evaluate(() => {
      const claim = document.querySelector('.claim')
      if (claim && claim.scrollWidth > claim.clientWidth)
        claim.style.fontSize = Math.floor(parseFloat(getComputedStyle(claim).fontSize) * claim.clientWidth / claim.scrollWidth) + 'px'
    })
    const state = await page.evaluate(() => {
      const cut = [...document.querySelectorAll('.zone, .zone *, .safe, .safe > *, .claim')].filter(node =>
        node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1).map(node => node.className || node.tagName)
      const view = document.documentElement
      if (view.scrollWidth > view.clientWidth) cut.push('page')
      return {cut, drawn: document.querySelector('.out')?.innerText ?? null}
    })
    if (state.cut.length) throw Error(name + ': text does not fit in ' + [...new Set(state.cut)].join(', '))
    return {png: await page.screenshot({fullPage: true, animations: 'disabled'}), drawn: state.drawn}
  } finally { await page.close() }
}

const pngSize = png => ({width: png.readUInt32BE(16), height: png.readUInt32BE(20)})

// out: the folder for the two files. frames: a folder for the PNG frames, or null. site: a gallery already built
// by build(), or null to build one into a temporary folder first.
export async function media({out = here('../docs/demo/'), frames = null, site = null, log = () => {}} = {}) {
  try { await run('ffmpeg', ['-version']) }
  catch { throw Object.assign(Error('ffmpeg is not on this machine. It joins the frames into the GIF. Nothing was downloaded.\nInstall ffmpeg and run this again.'), {setup: true}) }
  let env = null
  // The launcher's message ends with a line about an option of the runner. This script has no such option.
  try { env = await launch() } catch (error) { throw Object.assign(Error(error.message.replace(/\nOr use an installed browser.*$/, '')), {setup: true}) }
  const {browser} = env
  const work = await mkdtemp(join(tmpdir(), 'nd-media-'))
  let server = null
  try {
    // 1. The gallery, built now from the fixture and the runner, and the demo command, run now.
    const root = site ?? join(work, 'site')
    const manifest = site ? JSON.parse(await readFile(join(root, 'verdicts.json'), 'utf8')) : await build({out: root, browser})
    const index = cards.findIndex(card => card.id === 'double-submit')
    const card = cards[index], built = manifest.cards[index]
    const lines = demoLines(await demo())
    server = serve(root).listen(0, '127.0.0.1')
    await once(server, 'listening')
    const origin = 'http://127.0.0.1:' + server.address().port

    // 2. The card, played twice: once for the animation and once at the scale of the still image.
    const large = await capture(browser, origin, card, hero)
    const small = await capture(browser, origin, card, social)
    const runner = {broken: built.versions.broken.facts, fixed: built.versions.fixed.facts}
    const problems = [large, small].flatMap(play => disagreements(card, runner, play.played, 'hand'))
    const text = captions(large.played)

    // 3. The frames.
    const css = await tokens()
    const height = Math.ceil(Math.max(...Object.values(large.states).flatMap(state => versions.map(version => cut(state[version]))))) + 16
    const steps = [
      {name: 'idle', state: 'idle', caption: 'Two versions of one Save form.'},
      {name: 'first', state: 'first', mark: 'button', caption: 'Click Save in both.'},
      {name: 'second', state: 'second', mark: 'button', caption: 'Click again before the reply arrives.'},
      {name: 'said', state: 'saved', mark: 'status', caption: text.said},
      {name: 'stored', state: 'saved', mark: 'server', caption: text.stored}
    ]
    const story = [...steps.map((step, index) => ({...step, zone: `<div class="zone say"><p class="step">Step ${index + 1} of ${steps.length}</p>`
      + `<p class="caption">${escape(step.caption)}</p><p class="note">Screenshots of the gallery, one step at a time.</p></div>`})),
      {name: 'verdict', state: 'saved', zone: `<div class="zone term"><p class="prompt">$ npm run demo</p>${printed(lines)}</div>`}]
    const stage = await browser.newContext({viewport: {width: hero.width, height: 100}, deviceScaleFactor: density})
    const still = await browser.newContext({viewport: {width: social.width, height: social.height}, deviceScaleFactor: 1})
    const files = []
    try {
      for (const beat of story) {
        const shot = await draw(stage, heroPage({css, shots: large.states[beat.state], mark: beat.mark, zone: beat.zone, height}), beat.name)
        if (beat.name === 'verdict') problems.push(...differences({lines, drawn: shot.drawn, played: large.played, reason: built.versions.broken.reason}))
        files.push({name: 'hero-' + files.length + '-' + beat.name + '.png', png: shot.png, seconds: seconds[beat.name]})
      }
      const card640 = await draw(still, socialPage({css, shots: small.states.saved, headline: small.headline, lines: lines.slice(2),
        logo: await readFile(here('../docs/brand/neuroscience-design.svg'))}), 'social preview')
      problems.push(...differences({lines, shown: lines.slice(2), drawn: card640.drawn, played: small.played, reason: built.versions.broken.reason}))
      files.push({name: 'social-preview.png', png: card640.png})
    } finally {
      await stage.close()
      await still.close()
    }
    const preview = files.at(-1), moving = files.slice(0, -1)
    const size = pngSize(preview.png)
    if (size.width !== social.width || size.height !== social.height) problems.push('The social preview is ' + size.width + ' by ' + size.height)
    if (new Set(moving.map(file => pngSize(file.png).height)).size !== 1) problems.push('The frames of the animation differ in height')
    if (problems.length) throw Error(problems.join('\n'))

    // 4. The animation: the last frame first, then the six frames in order. ffmpeg only joins them.
    const order = [{...moving.at(-1), seconds: seconds.poster}, ...moving]
    for (const file of files) await writeFile(join(work, file.name), file.png)
    await writeFile(join(work, 'frames.txt'), 'ffconcat version 1.0\n' + order.map(file => "file '" + file.name + "'\nduration " + file.seconds).join('\n') + '\n')
    await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', 'frames.txt',
      '-filter_complex', '[0:v]split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none',
      '-loop', String(hero.loop), '-final_delay', String(Math.round(seconds.verdict * 100)), 'hero.gif'], {cwd: work})
    const gif = await readFile(join(work, 'hero.gif'))
    const info = gifInfo(gif)
    const wanted = order.map(file => file.seconds)
    const wrong = [
      info.width > 1640 && 'it is ' + info.width + ' px wide',
      gif.length >= hero.limit && 'it has ' + bytes(gif.length) + ', the limit is ' + bytes(hero.limit),
      info.loop !== hero.loop && 'its loop count is ' + info.loop,
      JSON.stringify(info.delays) !== JSON.stringify(wanted) && 'its frames stay ' + info.delays.join(', ') + ' s, not ' + wanted.join(', ') + ' s'
    ].filter(Boolean)
    if (wrong.length) throw Error('hero.gif is not as specified: ' + wrong.join('; '))

    await mkdir(out, {recursive: true})
    await writeFile(join(out, 'hero.gif'), gif)
    await writeFile(join(out, 'social-preview.png'), preview.png)
    if (frames) {
      await mkdir(frames, {recursive: true})
      for (const file of files) await copyFile(join(work, file.name), join(frames, file.name))
    }
    const digest = sha(files.map(file => sha(file.png)).join('\n'))
    log('Frames. Each form is a screenshot of the built gallery, played with real clicks.\n')
    for (const file of files) {
      const {width, height} = pngSize(file.png)
      log('  ' + file.name.padEnd(21) + (width + 'x' + height).padEnd(11) + sha(file.png))
    }
    log('  all frames'.padEnd(34) + digest)
    log('\nThe dark box shows four lines the demo command printed in this run:\n')
    for (const line of lines) log('  ' + line)
    log('\nThey agree with the played card: ' + versions.map(version => version + ' showed ' + JSON.stringify(large.played[version].status)
      + ', ' + count(large.played[version].writes, 'write') + ', ' + count(large.played[version].records, 'record')).join('; ') + '.')
    return {gif: {...info, bytes: gif.length, sha256: sha(gif)}, preview: {...size, bytes: preview.png.length, sha256: sha(preview.png)},
      frames: files.map(file => ({name: file.name, sha256: sha(file.png)})), digest, lines, played: large.played,
      playwright: env.playwright, chromium: env.chromium}
  } finally {
    server?.closeAllConnections()
    server?.close()
    await browser.close()
    await rm(work, {recursive: true, force: true})
  }
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2)
  const keep = args[0] === '--frames' && args.length === 2 && !args[1].startsWith('--') ? resolve(args[1]) : null
  if (args.length && !keep) {
    console.error('Usage: node gallery/media.mjs [--frames <dir>]')
    process.exit(2)
  }
  const started = Date.now()
  const out = here('../docs/demo/')
  const shown = name => relative(process.cwd(), join(out, name)) || name
  try {
    const made = await media({out, frames: keep, log: console.log})
    console.log('\n' + shown('hero.gif') + '  ' + made.gif.width + 'x' + made.gif.height + ', ' + made.gif.frames + ' frames, '
      + made.gif.seconds + ' s a play, loop count ' + made.gif.loop + ', ' + bytes(made.gif.bytes) + ', sha256 ' + made.gif.sha256)
    console.log(shown('social-preview.png') + '  ' + made.preview.width + 'x' + made.preview.height + ', ' + bytes(made.preview.bytes) + ', sha256 ' + made.preview.sha256)
    if (keep) console.log('Frames kept in ' + keep)
    console.log('Playwright ' + made.playwright + ', Chromium ' + made.chromium + ', ' + ((Date.now() - started) / 1000).toFixed(1) + ' s.')
  } catch (error) {
    console.error(error.message)
    process.exitCode = error.setup ? 2 : 1
  }
}
