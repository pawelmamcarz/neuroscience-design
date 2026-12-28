import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { mkdtemp, readFile, readdir, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { build, disagreements, verify } from '../gallery/build.mjs'
import { cards, extra, pending } from '../gallery/cards.mjs'
import { open, pressPlay, settled, view } from '../gallery/play.mjs'
import { serve } from '../gallery/serve.mjs'
import { fixture } from '../scripts/fixture.mjs'
import { launch } from '../scripts/launch.mjs'

// One build into a scratch folder and one browser for the whole file. gallery/dist is left alone.
const root = new URL('..', import.meta.url)
const text = name => readFileSync(new URL(name, root), 'utf8')
const out = await mkdtemp(join(tmpdir(), 'nd-gallery-'))
const { browser } = await launch()
const manifest = await build({out, browser})
const site = serve(out).listen(0, '127.0.0.1')
await once(site, 'listening')
const origin = 'http://127.0.0.1:' + site.address().port
test.after(async () => {
  await browser.close()
  site.closeAllConnections()
  site.close()
  await rm(out, {recursive: true, force: true})
})

const built = name => readFile(join(out, name), 'utf8')
const files = async (dir = '') => (await Promise.all((await readdir(join(out, dir), {withFileTypes: true})).map(entry =>
  entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]))).flat().sort()
const widths = [1280, 390]
const repository = 'https://github.com/pawelmamcarz/neuroscience-design'

test('the build writes the index, one page per card and the copied fixture pages', async () => {
  const list = await files()
  assert.equal(cards.length, 7)
  assert.equal(manifest.cards.length, 7)
  for (const name of ['index.html', 'shell.css', 'shell.js', 'frame.js', 'verdicts.json',
    ...cards.map(card => join('bug', card.id, 'index.html'))])
    assert.ok(list.includes(name), name)
  // Only pages a card plays are copied: the two Save pages, the correct order form and six variants of it.
  const copies = list.filter(name => name.startsWith('p/'))
  assert.deepEqual(copies, ['p/broken/index.html', 'p/index.html', 'p/wizard/index.html',
    ...['eager', 'forgetful', 'hollow', 'mute', 'rekeyed', 'wiping'].map(name => 'p/wizard/' + name + '/index.html')].sort())
  assert.deepEqual(list.filter(name => !/\.(html|css|js|json)$/.test(name)), [], 'text files only')
  assert.ok(list.length <= 24, list.length + ' files')
})

test('every copied page is the fixture page plus one script tag', async t => {
  const server = fixture().listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const marker = '<html lang="en">'
  for (const name of (await files()).filter(name => name.startsWith('p/'))) {
    const route = '/' + name.slice(2, -'index.html'.length).replace(/^\/|\/$/g, '')
    const page = await (await fetch('http://127.0.0.1:' + server.address().port + route)).text()
    const depth = name.split('/').length - 1
    assert.equal(await built(name), page.replace(marker, marker + '<script src="' + '../'.repeat(depth) + 'frame.js"></script>'), name)
  }
})

test('seven cards carry the runner line for the broken and the fixed version', async () => {
  const index = await built('index.html')
  for (const [number, card] of manifest.cards.entries()) {
    const {broken, fixed} = card.versions
    // The runner's own columns: scenario, verdict, reason.
    assert.match(broken.line, new RegExp('^' + card.scenario + ' +FAIL +\\S'), card.id)
    assert.match(fixed.line, new RegExp('^' + card.scenario + ' +pass$'), card.id)
    assert.equal(broken.line, (card.scenario.padEnd(11) + 'FAIL'.padEnd(10) + broken.reason).trimEnd())
    const page = await built(join('bug', card.id, 'index.html'))
    for (const line of [broken.line, fixed.line]) assert.ok(page.includes('<code>' + line.replaceAll('&', '&amp;') + '</code>'), card.id + ': ' + line)
    assert.equal(page.split('class="version ').length - 1, 2, card.id + ' shows two versions')
    assert.ok(page.includes('Broken on purpose') && page.includes('Fixed'), card.id + ' labels both versions')
    assert.ok(page.includes('Bug ' + (number + 1) + ' of 7'), card.id)
    assert.ok(index.includes('href="bug/' + card.id + '/"'), 'index links ' + card.id)
    assert.ok(index.includes(broken.line), 'index quotes ' + card.id)
  }
  // The measured appendix of the proposal, for the pages that are played.
  assert.deepEqual(manifest.cards.map(card => [card.versions.broken.page, card.versions.broken.reason]), [
    ['/broken', 'Expected 1 POST to the endpoint, counted 2'],
    ['/wizard/forgetful', 'Reload did not restore step or values'],
    ['/wizard/wiping', 'Rejected submit did not keep entered values'],
    ['/wizard/rekeyed', 'Resend carried a different key than the first attempt'],
    ['/wizard/hollow', 'Failed load shown as the empty state on HTTP 503'],
    ['/wizard/eager', 'Enter in #qty wrote before commit'],
    ['/wizard/mute', 'Status has no live region before the commit: #status']])
  assert.deepEqual(JSON.parse(await built('verdicts.json')).cards.map(card => card.versions.broken.line),
    manifest.cards.map(card => card.versions.broken.line))
})

test('every other defect of the fixture is listed as not yet playable, with its line', async () => {
  const names = /const variants = \[([^\]]+)\]/.exec(text('scripts/fixture.mjs'))[1].match(/[a-z]+/g)
  assert.equal(names.length, 17)
  const played = cards.map(card => card.broken.split('/').at(-1))
  const listed = pending.map(row => row.page.split('/').at(-1))
  assert.deepEqual([...played.filter(name => name !== 'broken'), ...listed, extra.page.split('/').at(-1)].sort(), [...names].sort())
  const index = await built('index.html')
  assert.match(index, /Not yet playable/)
  assert.equal(manifest.pending.length, 10)
  for (const row of manifest.pending) {
    assert.match(row.line, new RegExp('^' + row.scenario + ' +FAIL +\\S'), row.page)
    assert.ok(index.includes(row.line.replaceAll('&', '&amp;')), row.page)
  }
  // The page that only looks wrong passes, and the index says so with the runner's line.
  assert.match(manifest.extra.line, /^enter +pass$/)
  assert.ok(index.includes(manifest.extra.line))
})

test('played by script, every card agrees with the runner and asks nothing of another origin', async () => {
  const report = await verify({out, manifest, browser})
  assert.deepEqual(report.problems, [])
  assert.deepEqual(report.foreign, [])
  assert.equal(report.cards.length, 7)
  // Each card was played twice: with real input, and with the page's own button.
  for (const card of report.cards) assert.deepEqual(Object.keys(card.played), ['hand', 'button'], card.id)
  const double = report.cards[0].played.hand
  assert.deepEqual([double.broken.status, double.broken.writes, double.fixed.status, double.fixed.writes], ['Saved', 2, 'Saved', 1])
  assert.ok(report.requests > 0)
  // The runner's command prints the line the first card shows.
  assert.equal(report.printed, manifest.cards[0].versions.broken.line)
})

test('a difference between the runner and the simulated server is named', () => {
  const card = cards[0]
  const runner = {broken: {said: 'Saved', writes: 2}, fixed: {said: 'Saved', writes: 1}}
  const same = {broken: {status: 'Saved', writes: 2}, fixed: {status: 'Saved', writes: 1}}
  assert.deepEqual(disagreements(card, runner, same, 'hand'), [])
  const drifted = {broken: {status: 'Saved', writes: 1}, fixed: {status: 'Saved', writes: 1}}
  assert.deepEqual(disagreements(card, runner, drifted, 'hand'),
    ['double-submit, broken, played by hand: runner {"said":"Saved","writes":2}, gallery {"said":"Saved","writes":1}'])
})

const scan = async page => (await new AxeBuilder({page}).exclude('iframe').analyze()).violations.map(v => v.id + ' x' + v.nodes.length)
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

test('the shell has no axe violation and no sideways scroll at 1280 px and 390 px', async () => {
  await Promise.all(widths.map(async width => {
    const paths = ['', ...cards.map(card => 'bug/' + card.id + '/')]
    for (const path of paths) {
      const {page, context} = await open(browser, origin + '/' + path, {width, height: 900})
      await settled(page)
      assert.deepEqual(await scan(page), [], path + ' at ' + width)
      assert.ok(await noSideScroll(page), path + ' scrolls sideways at ' + width)
      if (path === '' || path === 'bug/lost-reply/') {
        // Again after a play, when the result panels hold their longest text.
        await page.locator('[data-do=play]').click()
        await settled(page)
        assert.deepEqual(await scan(page), [], path + ' after play at ' + width)
        assert.ok(await noSideScroll(page), path + ' scrolls sideways after play at ' + width)
      }
      await context.close()
    }
  }))
})

test('the first card plays from the keyboard alone, and the result is announced', async () => {
  const {page, context} = await open(browser, origin + '/', {width: 1280, height: 900})
  await settled(page)
  const focused = slot => page.evaluate(slot => {
    const frame = document.querySelector('iframe[data-slot=' + slot + ']')
    return document.activeElement === frame && frame.contentDocument.activeElement?.id === 'save'
  }, slot)
  for (const slot of ['a', 'b']) {
    for (let i = 0; i < 40 && !await focused(slot); i++) await page.keyboard.press('Tab')
    assert.ok(await focused(slot), 'Save in ' + slot + ' reached with Tab')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
  }
  await settled(page)
  const {broken, fixed} = await view(page)
  assert.deepEqual([broken.status, broken.writes, fixed.status, fixed.writes], ['Saved', 2, 'Saved', 1])
  const summary = page.locator('.card [role=status]')
  assert.match(await summary.innerText(), /Broken on purpose: .*“Saved”.*2 writes.*Fixed: .*“Saved”.*1 write\b/s)
  // Focus is visible on a control of the shell.
  await page.locator('[data-do=reset]').focus()
  const outline = await page.locator('[data-do=reset]').evaluate(el => getComputedStyle(el).outlineStyle + ' ' + parseFloat(getComputedStyle(el).outlineWidth))
  assert.match(outline, /^solid [2-9]/)
  await context.close()
})

test('a play on the index leaves the page of the first card unplayed', async () => {
  // Both pages show the first pair, and one tab keeps one session store for the whole site.
  const {page, context} = await open(browser, origin + '/')
  await pressPlay(page)
  assert.equal((await view(page)).broken.writes, 2)
  await page.locator('.bugs a').first().click()
  await page.waitForURL(origin + '/' + manifest.cards[0].path)
  await settled(page)
  const fresh = await view(page)
  assert.deepEqual([fresh.broken.status, fresh.broken.writes, fresh.fixed.status, fresh.fixed.writes], ['Ready', 0, 'Ready', 0])
  for (const slot of ['a', 'b']) assert.ok(await page.frameLocator('iframe[data-slot=' + slot + ']').locator('#save').isEnabled(), 'Save in ' + slot)
  // The index still holds its own play.
  await page.goBack()
  await page.waitForURL(origin + '/')
  await settled(page)
  const kept = await view(page)
  assert.deepEqual([kept.broken.status, kept.broken.writes, kept.fixed.writes], ['Saved', 2, 1])
  await context.close()
})

test('after a play the focus is where the visitor left it', async () => {
  const active = page => page.evaluate(() => document.activeElement.textContent.trim())
  const onScreen = locator => locator.evaluate(el => {
    const box = el.getBoundingClientRect()
    return box.top >= 0 && box.bottom <= innerHeight
  })
  for (const id of ['double-submit', 'lost-reply']) {
    // A short window, so the footer is below the fold and focusing a link there scrolls the page.
    const {page, context} = await open(browser, origin + '/bug/' + id + '/', {width: 1280, height: 600})
    await settled(page)
    const play = page.locator('[data-do=play]'), link = page.locator('.foot a', {hasText: 'Repository'})
    // Nobody moved: the focus is on the button that was pressed, also when an example took it during the play.
    await play.focus()
    await page.keyboard.press('Enter')
    await settled(page)
    assert.equal(await active(page), 'Play it for me', id)
    // The visitor moves on to the footer while the play runs. In the order form each later step takes the focus
    // into the example. Either way it ends on the link, and the link is in view.
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.querySelector('.card').dataset.playing === 'true')
    await link.focus()
    assert.ok(await page.evaluate(() => scrollY > 0), id + ' scrolled to the footer')
    await settled(page)
    assert.equal(await active(page), 'Repository', id)
    assert.ok(await onScreen(link), id + ' keeps the link in view')
    await context.close()
  }
})

test('the title of the index fits all seven cards', async () => {
  const [, title] = /<title>([^<]*)<\/title>/.exec(await built('index.html'))
  assert.equal(title, 'Play the Bug: seven small bugs to play in the browser')
  // Three of the broken versions never show the word, so the title must not promise it.
  const shown = manifest.cards.map(card => JSON.stringify(card.versions.broken.facts))
  assert.ok(shown.filter(facts => !facts.includes('Saved')).length >= 3, shown.join(' '))
  assert.doesNotMatch(title, /Saved/)
})

test('the site works under a sub-path, as a project page is served', async t => {
  const parent = await mkdtemp(join(tmpdir(), 'nd-gallery-path-'))
  await symlink(out, join(parent, 'neuroscience-design'))
  const host = serve(parent).listen(0, '127.0.0.1')
  t.after(async () => {
    host.closeAllConnections()
    host.close()
    await rm(parent, {recursive: true, force: true})
  })
  await once(host, 'listening')
  const base = 'http://127.0.0.1:' + host.address().port + '/neuroscience-design/'
  const card = manifest.cards.find(card => card.id === 'failed-load')
  const {page, context, requests, missing} = await open(browser, base + card.path)
  await pressPlay(page)
  const played = await view(page)
  assert.deepEqual(disagreements(cards.find(each => each.id === card.id), {broken: card.versions.broken.facts, fixed: card.versions.fixed.facts}, played, 'button'), [])
  // The examples ask for /recent and /save at the root of the host. Neither leaves the page.
  assert.deepEqual(requests.filter(url => !url.startsWith(base)), [])
  assert.deepEqual(missing, [])
  await page.locator('.crumbs a').click()
  await page.waitForURL(base)
  await context.close()
  const direct = await open(browser, base + 'p/wizard/eager/')
  await direct.page.waitForURL(base)
  assert.deepEqual(direct.requests.filter(url => !url.startsWith(base)), [])
  await direct.context.close()
})

test('opened outside the gallery, a copied page asks nothing of the network', async t => {
  // On its own the page goes to the gallery index.
  const {page, context, requests} = await open(browser, origin + '/p/wizard/hollow/', {width: 800, height: 600})
  await page.waitForURL(origin + '/')
  await settled(page)
  assert.ok(requests.every(url => url.startsWith(origin + '/')), requests.join(' '))
  assert.ok(!requests.some(url => /\/(save|status|recent)$/.test(url)), requests.join(' '))
  await context.close()
  // Framed by a page that is not the gallery, its requests are refused before they leave.
  const outer = createServer((req, res) => res.writeHead(200, {'Content-Type': 'text/html'})
    .end('<!doctype html><title>Outer</title><iframe src="' + origin + '/p/wizard/"></iframe>')).listen(0, '127.0.0.1')
  t.after(() => outer.close())
  await once(outer, 'listening')
  const elsewhere = await open(browser, 'http://127.0.0.1:' + outer.address().port + '/', {width: 800, height: 600})
  const frame = elsewhere.page.frameLocator('iframe')
  await frame.locator('#recent').filter({hasText: 'Could not load recent orders.'}).waitFor()
  assert.deepEqual(elsewhere.requests.filter(url => url.startsWith(origin)).map(url => url.slice(origin.length)).sort(),
    ['/frame.js', '/p/wizard/'])
  await elsewhere.context.close()
})

test('the site names no address but the repository, and keeps nothing but session storage', async () => {
  for (const name of await files()) {
    const source = await built(name)
    for (const [address] of source.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi))
      assert.ok(address.startsWith(repository), name + ': ' + address)
    assert.doesNotMatch(source, /localStorage|indexedDB|document\.cookie|sendBeacon|XMLHttpRequest|WebSocket|EventSource|serviceWorker/, name)
    if (name.endsWith('.html') && !name.startsWith('p/')) {
      // Every file a page loads is named by a relative path. Links to the repository are the only absolute addresses.
      for (const [, attribute, value] of source.matchAll(/\s(src|href)="([^"]*)"/g))
        assert.ok(attribute === 'href' && value.startsWith(repository) || !/^([a-z]+:|\/)/i.test(value) || value.startsWith('data:image/svg+xml,'),
          name + ': ' + attribute + ' ' + value)
      assert.match(source, /<meta http-equiv="Content-Security-Policy" content="default-src 'none';[^"]*connect-src 'none'/, name)
      assert.doesNotMatch(source, /\sstyle="|<style|\son[a-z]+="/, name + ' has no inline style or handler')
    }
  }
  assert.doesNotMatch(await built('frame.js'), /https?:/)
  const css = await built('shell.css')
  assert.doesNotMatch(css, /@import|url\(|animation|transition/)
  assert.match(css, /:focus-visible/)
  // English only, plain wording, and no claim about attention, conversion or the brain.
  const prose = (await built('index.html')).replace(/<[^>]+>/g, ' ')
  assert.doesNotMatch(prose, /\u2014|\battention\b|\bconversion\b|\bbrain\b|your app|production|staging/i)
  for (const link of [repository + '"', repository + '#install"', repository + '/blob/main/LICENSE"'])
    assert.ok((await built('index.html')).includes('href="' + link), link)
})

test('the Pages workflow builds with verification on the repository runner and deploys with the Pages actions', () => {
  const workflow = text('.github/workflows/pages.yml')
  assert.doesNotMatch(workflow, /\t/)
  assert.match(workflow, /^on:\n  push:\n    branches: \[main\]\n  workflow_dispatch:/m)
  assert.equal(workflow.match(/runs-on: \[self-hosted, Linux, X64, bielik\]$/gm)?.length, 2)
  assert.doesNotMatch(workflow, /ubuntu-latest/)
  assert.ok(workflow.includes('npx playwright install chromium --only-shell\n'))
  assert.doesNotMatch(workflow, /--with-deps/)
  assert.match(workflow, /npm run gallery:verify/)
  assert.match(workflow, /uses: actions\/upload-pages-artifact@v\d+\n\s+with:\n\s+path: gallery\/dist/)
  assert.match(workflow, /uses: actions\/deploy-pages@v\d+/)
  // A run started by hand on another branch or tag builds, and deploys nothing.
  assert.match(workflow, /\n  deploy:\n    needs: build\n    if: github\.ref == 'refs\/heads\/main'\n/)
  // The same majors as the test workflow for the two actions both use.
  const tests = text('.github/workflows/test.yml')
  for (const action of ['actions/checkout', 'actions/setup-node'])
    assert.equal(new RegExp(action + '@v\\d+').exec(workflow)?.[0], new RegExp(action + '@v\\d+').exec(tests)[0])
  assert.match(workflow, /pages: write/)
  assert.match(workflow, /id-token: write/)
  const scripts = JSON.parse(text('package.json')).scripts
  assert.equal(scripts['gallery:build'], 'node gallery/build.mjs')
  assert.equal(scripts['gallery:verify'], 'node gallery/build.mjs --verify')
  assert.ok(text('.gitignore').split('\n').includes('gallery/dist/'))
})
