import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer, request as forward } from 'node:http'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'
import { render } from './report.mjs'

export const cases = ['normal', 'slow', 'reject', 'lost', 'double', 'keyboard',
  'back', 'interrupt', 'mobile', 'nocolor']

// Response delay for the slow and double scenarios, in ms.
export const delay = 900
// Pause after each press and release of the double click, in ms.
const gap = 40

const untested = (scenario, reason) => ({scenario, passed:null, untested:reason, attempts:0, writes:0,
  reconciled:null, preserved:null, restored:null, blocked:0, states:[], scanned:false, violations:[], incomplete:0})

// Runs in the page. Measures one pointer target against the viewport and WCAG 2.5.8.
// Only the Spacing exception is evaluated. Other exceptions need manual review.
function measureTarget(el, selector) {
  const round = n => Math.round(n * 100) / 100
  const box = el.getBoundingClientRect()
  const x = box.left + box.width / 2, y = box.top + box.height / 2
  const inViewport = box.width > 0 && box.height > 0 && box.left >= 0 && box.top >= 0
    && box.right <= innerWidth && box.bottom <= innerHeight
  const top = inViewport ? document.elementFromPoint(x, y) : null
  const small = r => r.width < 24 || r.height < 24
  let spacing = null
  if (small(box)) {
    const shown = other => other !== el && !el.contains(other) && !other.contains(el)
      && other.getClientRects().length && getComputedStyle(other).visibility === 'visible'
    const others = [...document.querySelectorAll(
      'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[tabindex]:not([tabindex="-1"])'
    )].filter(shown).map(other => other.getBoundingClientRect())
    spacing = others.every(r => {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      if (small(r) && Math.hypot(cx - x, cy - y) < 24) return false
      const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom)
      return Math.hypot(dx, dy) >= 12
    })
  }
  return {selector, width:round(box.width), height:round(box.height), inViewport,
    covered: inViewport ? !(top && (top === el || el.contains(top))) : null,
    belowMinimum: small(box), spacing,
    viewport:{width:innerWidth, height:innerHeight},
    horizontalScroll: document.documentElement.scrollWidth > innerWidth}
}

export async function audit(browser, config, scenario, output) {
  if (!cases.includes(scenario)) throw Error('Unknown scenario')
  const url = new URL(config.url)
  if (url.protocol !== 'http:' || !['localhost','127.0.0.1','[::1]'].includes(url.hostname))
    throw Error('Use an isolated HTTP loopback fixture')
  const endpoint = new URL(config.endpoint, url)
  if (!config.endpoint || endpoint.origin !== url.origin || !config.action || !config.status)
    throw Error('Provide same-origin endpoint, action and status selectors')
  const steps = config.steps ?? []
  if (!Array.isArray(steps) || steps.some(s => !s || typeof s.action !== 'string' || typeof s.expected !== 'string'
      || (s.status !== undefined && typeof s.status !== 'string')
      || (s.fill !== undefined && (!s.fill || typeof s.fill !== 'object' || Array.isArray(s.fill)
        || Object.values(s.fill).some(v => typeof v !== 'string')))))
    throw Error('Each step needs an action selector, expected status text and optional status selector and string fill values')
  const timeout = config.timeout ?? 5000
  if (!Number.isInteger(timeout) || timeout < 100 || timeout > 30000) throw Error('Use a timeout of 100 to 30000 ms')
  if (scenario === 'back' && !(steps.length && config.back))
    return untested(scenario, 'Needs steps and a back declaration')
  if (scenario === 'interrupt' && !(steps.length && config.interrupt))
    return untested(scenario, 'Needs steps and an interrupt declaration')
  const keyboard = scenario === 'keyboard', mobile = scenario === 'mobile'
  const delayed = scenario === 'slow' || scenario === 'double'
  let reconciled = null, preserved = null, restored = null, emulated = null
  let attempts = 0, writes = 0, blocked = 0, failure = null, scanned = false, incomplete = 0
  let phase = 'Page', committing = false, proxied = 0
  const states = [], focusOrder = [], targets = [], inflight = new Set()
  let violations = []
  // The first failure is the root cause. Later ones do not replace it.
  const fail = reason => { failure ??= reason }
  const outside = () => 'Blocked ' + blocked + ' request' + (blocked === 1 ? '' : 's') + ' outside the allowed set'
  // Every request the route handler lets through, and every redirect hop after it, passes this proxy.
  // Playwright does not route redirect hops, so the origin check has to sit on the network path.
  const proxy = createServer((incoming, outgoing) => {
    proxied++
    let target = null
    try { target = new URL(incoming.url) } catch {}
    if (!target || target.origin !== url.origin || incoming.method !== 'GET') {
      blocked++
      return incoming.socket.destroy()
    }
    const upstream = forward({host:url.hostname.replace(/^\[|\]$/g, ''), port:url.port || 80, method:'GET',
      path:target.pathname + target.search, headers:incoming.headers}, response => {
      outgoing.writeHead(response.statusCode, response.rawHeaders)
      response.pipe(outgoing)
    })
    upstream.on('error', () => outgoing.destroy())
    outgoing.on('close', () => upstream.destroy())
    upstream.end()
  }).on('connect', (incoming, socket) => { proxied++; blocked++; socket.destroy() })
    .on('clientError', (error, socket) => socket.destroy())
  proxy.listen(0, '127.0.0.1')
  await once(proxy, 'listening')
  let context = null
  try {
    context = await browser.newContext({
      reducedMotion: keyboard ? 'reduce' : 'no-preference',
      forcedColors: scenario === 'nocolor' ? 'active' : 'none',
      serviceWorkers: 'block',
      proxy: {server:'http://127.0.0.1:' + proxy.address().port, bypass:'<-loopback>'},
      ...(mobile ? {viewport:{width:360, height:640}, hasTouch:true, isMobile:true} : {})
    })
    await context.routeWebSocket('**/*', socket => socket.close())
    const handle = async route => {
      const request = route.request()
      const target = new URL(request.url())
      if (config.recovery && request.method() === 'GET' &&
          target.href === new URL(config.recovery.endpoint,url).href && target.origin === url.origin)
        return route.fulfill({ json: writes ? config.recovery.committed : config.recovery.empty })
      if (target.href === endpoint.href && request.method() === 'POST') {
        if (!committing) {
          blocked++
          fail(phase + ' wrote before commit')
          return route.abort()
        }
        attempts++
        if (delayed) await new Promise(done => setTimeout(done, delay))
        if (scenario === 'reject') return route.fulfill({ status: 422, json: config.failure ?? {ok:false} })
        writes++
        if (scenario === 'lost') return route.abort('failed')
        return route.fulfill({ json: config.success ?? {ok:true} })
      }
      if (target.origin === url.origin && request.method() === 'GET')
        return route.continue()
      blocked++
      return route.abort()
    }
    await context.route('**/*', route => {
      // A handler can outlive its page. Its counts still have to land before the result is read.
      const running = handle(route).catch(() => {})
      inflight.add(running)
      return running.finally(() => inflight.delete(running))
    })
    const page = await context.newPage()
    page.setDefaultTimeout(timeout)
    await page.goto(url.href)
    if (!proxied) throw Error('Browser ignored the per-context proxy, so redirects cannot be checked')
    const read = async selector => {
      const element = page.locator(selector)
      const matches = await element.count()
      if (matches !== 1) {
        // A blocked navigation leaves no page to read. Name the block, not the missing element.
        if (blocked) fail(outside())
        fail('Status selector must match exactly one element, matched ' + matches + ': ' + selector)
        return {text:null, visible:false}
      }
      return {text:await element.innerText(), visible:await element.isVisible()}
    }
    const capture = async (label, selector = config.status) => {
      states.push({label, ...await read(selector)})
      if (output) await page.screenshot({path:resolve(output, scenario + '-' + label + '.png')})
    }
    const holds = (check, arg, wait = timeout) =>
      page.waitForFunction(check, arg, {timeout:wait}).then(() => true, () => false)
    // Same rule as read: exactly one match, never the first of several.
    const reaches = (selector, text, wait) => holds(([s,t]) => {
      const found = document.querySelectorAll(s)
      return found.length === 1 && found[0].innerText.trim() === t
    }, [selector,text], wait)
    // The last configured fill for a selector is the value the page should keep.
    const filled = [...new Map(steps.flatMap(s => Object.entries(s.fill ?? {})))]
    const kept = () => holds(pairs => pairs.every(([s,v]) => document.querySelector(s)?.value === v), filled)
    const focused = locator => locator.evaluate(el => document.activeElement === el)
    const tabTo = async (locator, selector) => {
      for (let i=0; i<30 && !await focused(locator); i++) {
        await page.keyboard.press('Tab')
        focusOrder.push(await page.evaluate(() => {
          const el = document.activeElement
          if (!el || el === document.body) return {tag:'body'}
          const name = el.getAttribute('aria-label') || el.labels?.[0]?.innerText || el.innerText || el.getAttribute('name') || ''
          return {tag:el.tagName.toLowerCase(), id:el.id || null, role:el.getAttribute('role'), name:name.trim().slice(0,80)}
        }))
      }
      if (!await focused(locator)) throw Error('Unreachable in 30 tabs: ' + selector)
    }
    // Returns false when the action cannot be used as configured. Sets failure.
    const activate = async (selector, commit) => {
      const locator = page.locator(selector)
      if (keyboard) {
        await tabTo(locator, selector)
        await page.keyboard.press('Enter')
      } else if (mobile) {
        await locator.scrollIntoViewIfNeeded()
        const target = await locator.evaluate(measureTarget, selector)
        targets.push(target)
        if (!target.inViewport || target.covered) {
          fail('Action outside viewport or covered: ' + selector)
          return false
        }
        await locator.tap()
      } else if (commit && scenario === 'double') {
        // The pauses alone can outlast a short timeout, so they are added to it.
        await locator.dblclick({delay:gap, timeout:timeout + 4 * gap})
      } else await locator.click()
      return true
    }
    await capture('initial')
    if (scenario === 'nocolor') emulated = await page.evaluate(() => matchMedia('(forced-colors: active)').matches)
    const stepStatus = step => step.status ?? config.status
    for (const [index, step] of steps.entries()) {
      if (failure) break
      phase = 'Step ' + (index + 1)
      for (const [selector, value] of Object.entries(step.fill ?? {})) {
        if (keyboard) {
          await tabTo(page.locator(selector), selector)
          await page.keyboard.press('ControlOrMeta+A')
          // Typing an empty string types nothing, so delete the selection to match fill('').
          if (value === '') await page.keyboard.press('Backspace')
          else await page.keyboard.type(value)
        } else await page.locator(selector).fill(value)
      }
      if (!await activate(step.action, false)) break
      const reached = await reaches(stepStatus(step), step.expected)
      await capture('step-' + (index + 1), stepStatus(step))
      if (!reached) fail('Step ' + (index + 1) + ' did not reach expected status')
    }
    const last = steps.at(-1)
    if (!failure && scenario === 'back') {
      phase = 'Back or forward'
      const selector = config.back.status ?? stepStatus(last)
      const prior = config.back.expected ?? steps.at(-2)?.expected
      if (!prior) throw Error('Supply back.expected for a single step')
      await page.goBack()
      preserved = await reaches(selector, prior)
      await capture('back', selector)
      if (preserved) {
        await page.goForward()
        preserved = await reaches(selector, config.back.forward ?? last.expected)
        await capture('forward', selector)
      }
      if (preserved && config.back.values !== false) preserved = await kept()
      if (!preserved) fail('Back and forward did not preserve step or values')
    }
    if (!failure && scenario === 'interrupt') {
      phase = 'Reload'
      const selector = config.interrupt.status ?? stepStatus(last)
      await page.reload()
      restored = await reaches(selector, config.interrupt.expected ?? last.expected)
      if (restored && config.interrupt.values !== false) restored = await kept()
      await capture('interrupted', selector)
      if (!restored) fail('Reload did not restore step or values')
    }
    const expected = config.expected?.[scenario] ?? config.expected?.normal
    if (!expected || (['lost','reject'].includes(scenario) && !config.expected[scenario]))
      throw Error('Supply expected terminal text for normal, reject and lost')
    let terminal = null
    // Only now may the endpoint be written. The flag goes up before the action so its POST counts.
    if (!failure) committing = true
    if (!failure && await activate(config.action, true)) {
      if (delayed) await capture('pending')
      // The delayed response cannot arrive inside a timeout shorter than the delay, so wait for both.
      const reached = await reaches(config.status, expected, timeout + (delayed ? delay : 0))
      await capture('final')
      terminal = states.at(-1)
      if (!reached) fail('Terminal status text not shown')
      else if (scenario === 'lost' && config.recovery) {
        await page.reload()
        reconciled = await reaches(config.status, config.recovery.expected)
        await capture('reopened')
        reconciled = reconciled && states.at(-1).visible
        if (!reconciled) fail('Reload did not reconcile the unknown outcome')
      }
    }
    if (page.url().startsWith(url.origin + '/')) {
      const scan = await new AxeBuilder({page}).analyze()
      violations = scan.violations.map(v => ({id:v.id, impact:v.impact, count:v.nodes.length, help:v.helpUrl}))
      incomplete = scan.incomplete.length
      scanned = true
    }
    // Let delayed handlers finish so attempts, writes and blocked describe the whole run.
    await Promise.all(inflight)
    const pending = states.find(s => s.label === 'pending')
    const undersized = targets.filter(t => t.belowMinimum && !t.spacing)
    if (undersized.length) fail('Target under 24 by 24 CSS px without spacing: ' + undersized[0].selector)
    const due = scenario === 'reject' ? 0 : 1
    // Every reason for a fail gets a message. Order runs from cause to symptom.
    if (failure?.startsWith('Blocked ')) failure = outside()
    if (blocked) fail(outside())
    if (attempts !== 1) fail('Expected 1 POST to the endpoint, counted ' + attempts)
    if (writes !== due) fail('Expected ' + due + ' simulated write' + (due === 1 ? '' : 's') + ', counted ' + writes)
    if (pending && !(pending.visible && pending.text.trim() === config.expected.pending))
      fail('Pending status text not shown')
    if (terminal && terminal.text?.trim() !== expected) fail('Terminal status text not shown')
    if (terminal && !terminal.visible) fail('Terminal status not visible')
    let passed = !failure && attempts === 1 && writes === due
      && !blocked && reconciled !== false && preserved !== false && restored !== false
      && terminal?.visible === true && terminal.text.trim() === expected
      && (!pending || (pending.visible && pending.text.trim() === config.expected.pending))
    const result = {scenario, attempts, writes, reconciled, preserved, restored, blocked, states}
    if (keyboard) result.focusOrder = focusOrder
    if (mobile) result.targets = targets
    if (scenario === 'nocolor') {
      result.emulated = emulated
      if (!emulated && passed) { passed = null; result.untested = 'Forced colors emulation not active' }
    }
    if (failure) result.failure = failure
    return {...result, passed, scanned, violations, incomplete}
  } finally {
    await context?.close()
    proxy.closeAllConnections()
    proxy.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = process.argv[2] ?? 'evals/flow.json'
  const config = JSON.parse(await readFile(source,'utf8'))
  const dir = resolve('artifacts', String(Date.now()))
  await mkdir(dir,{recursive:true})
  const browser = await chromium.launch()
  const results = []
  try {
    for (const scenario of cases) {
      try { results.push(await audit(browser,config,scenario,dir)) }
      catch (error) { results.push({scenario, passed:false, error:error.message}) }
    }
  } finally { await browser.close() }
  await writeFile(resolve(dir,'report.json'),JSON.stringify(results,null,2))
  await writeFile(resolve(dir,'report.html'),render(results,{files:await readdir(dir), source}))
  console.table(results.map(r => ({scenario:r.scenario,
    passed:r.passed === null ? 'untested' : r.passed, violations:r.violations?.length})))
  console.log(dir)
  if (results.some(r => r.passed === false || r.violations?.length)) process.exitCode = 1
}
