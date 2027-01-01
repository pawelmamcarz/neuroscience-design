import AxeBuilder from '@axe-core/playwright'
import { resolve } from 'node:path'
import { createServer, request as forward } from 'node:http'
import { once } from 'node:events'
import { isMain } from './main.mjs'

export const cases = ['normal', 'slow', 'reject', 'lost', 'double', 'keyboard',
  'back', 'interrupt', 'mobile', 'nocolor', 'retry', 'resend', 'load', 'enter', 'live']

// Response delay for the slow and double scenarios, in ms.
export const delay = 900
// Wait after the Enter key, and between the two reads of a load failure text, in ms.
export const settle = 300
// HTTP status served for the load fault named status.
export const faultStatus = 503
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

// Runs in the page. Finds the live region that holds an element: the element or its nearest ancestor
// with aria-live polite or assertive, role status, alert or log, or an output element. aria-live off ends the search.
// Without root it returns that region. With root, the region found earlier, it says whether root still holds the
// element and is still a live region for it, continuing past any nearer one. Both come from one read of the page,
// so they describe the same moment. Undefined when no element matches.
function liveRegion({selector, root}) {
  const status = document.querySelector(selector)
  let found = null
  for (let node = status; node && !found; node = node.parentElement) {
    const live = node.getAttribute('aria-live')
    if (live === 'off') break
    const role = (node.getAttribute('role') ?? '').trim().split(/\s+/)[0]
    if ((live === 'polite' || live === 'assertive' || ['status', 'alert', 'log'].includes(role) || node.tagName === 'OUTPUT')
        && (!root || node === root)) found = node
  }
  if (!root) return found
  return status ? {holds:root.isConnected && root.contains(status), live:found === root} : undefined
}

// Every key a flow file may hold. Any other key stops the run, so a mistyped name is never read as an omitted one.
const known = ['url', 'endpoint', 'method', 'ignore', 'action', 'status', 'expected', 'timeout', 'success', 'failure',
  'recovery', 'steps', 'back', 'interrupt', 'retry', 'resend', 'load', 'enter', 'live']
// The write methods a flow may declare. GET is never a write here.
const methods = ['POST', 'PUT', 'PATCH', 'DELETE']
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = value => typeof value === 'string' && value !== ''
const maybe = (value, check) => value === undefined || check(value)
const flag = value => typeof value === 'boolean'
// The two ways the load scenario can fail a request.
const kinds = ['status', 'network']

// The texts of the status element a flow may declare under expected.
const texts = ['pending', 'normal', 'reject', 'lost']
const missing = 'Supply expected terminal text for normal, reject and lost'

// Checks a flow file without opening a page and throws the first problem found.
// Returns the parsed parts the runner uses. ignore comes back as absolute URL prefixes.
// full is for a run of every scenario: the eight that always run need the texts for normal, reject and lost.
// One scenario alone may need fewer, and load and enter need none, so audit asks for them per scenario.
export function validate(config, {full = false} = {}) {
  if (!plain(config)) throw Error('A flow file must hold one JSON object')
  const extra = Object.keys(config).filter(key => !known.includes(key))
  if (extra.length) throw Error('Unknown flow key: ' + extra.join(', '))
  let url = null
  try { url = new URL(config.url) } catch {}
  if (!url) throw Error('Use an isolated HTTP loopback fixture: url must be an absolute URL')
  if (url.protocol !== 'http:' || !['localhost','127.0.0.1','[::1]'].includes(url.hostname))
    throw Error('Use an isolated HTTP loopback fixture')
  const endpoint = new URL(config.endpoint, url)
  if (!config.endpoint || endpoint.origin !== url.origin || !config.action || !config.status)
    throw Error('Provide same-origin endpoint, action and status selectors')
  const method = config.method === undefined ? 'POST' : config.method
  if (!methods.includes(method)) throw Error('method must be POST, PUT, PATCH or DELETE')
  const steps = config.steps ?? []
  if (!Array.isArray(steps) || steps.some(s => !s || typeof s.action !== 'string' || typeof s.expected !== 'string'
      || (s.status !== undefined && typeof s.status !== 'string')
      || (s.fill !== undefined && (!s.fill || typeof s.fill !== 'object' || Array.isArray(s.fill)
        || Object.values(s.fill).some(v => typeof v !== 'string')))))
    throw Error('Each step needs an action selector, expected status text and optional status selector and string fill values')
  const timeout = config.timeout ?? 5000
  if (!Number.isInteger(timeout) || timeout < 100 || timeout > 30000) throw Error('Use a timeout of 100 to 30000 ms')
  if (!maybe(config.expected, v => plain(v) && texts.every(key => maybe(v[key], value => typeof value === 'string'))))
    throw Error('expected takes text for ' + texts.slice(0, -1).join(', ') + ' and ' + texts.at(-1))
  if (full && !['normal', 'reject', 'lost'].every(key => text(config.expected?.[key]))) throw Error(missing)
  const {retry, resend, load, enter, live} = config
  if (!maybe(retry, v => plain(v) && maybe(v.action, text) && maybe(v.values, flag)))
    throw Error('retry takes an optional action selector and values flag')
  if (!maybe(resend, v => plain(v) && plain(v.key) && (v.key.header === undefined) !== (v.key.body === undefined)
      && text(v.key.header ?? v.key.body) && maybe(v.action, text) && maybe(v.expected, text) && maybe(v.values, flag)))
    throw Error('resend needs key.header or key.body, and optional action, expected and values')
  let loadEndpoint = null
  if (load !== undefined) {
    try { if (plain(load) && text(load.endpoint)) loadEndpoint = new URL(load.endpoint, url) } catch {}
    // The page URL cannot be the load endpoint: the fault would hit the document itself.
    if (!loadEndpoint || loadEndpoint.origin !== url.origin || loadEndpoint.href.split('#')[0] === url.href.split('#')[0]
        || !text(load.failed) || !maybe(load.status, text)
        || !maybe(load.empty, text) || !maybe(load.retry, text) || !maybe(load.loaded, text)
        || (load.retry !== undefined && load.loaded === undefined)
        || !maybe(load.faults, v => Array.isArray(v) && v.length > 0 && v.every(kind => kinds.includes(kind))
          && new Set(v).size === v.length))
      throw Error('Provide a same-origin load endpoint, failed text and optional status, empty, retry with loaded, and faults')
  }
  if (!maybe(enter, v => plain(v) && text(v.field))) throw Error('enter needs a field selector')
  if (!maybe(live, flag)) throw Error('live must be true or false')
  // Each entry is an absolute http or https URL. A request whose URL starts with it is dropped without failing the run.
  // An origin is the shortest prefix: it comes back with its trailing slash, so it matches that origin only.
  const ignore = (Array.isArray(config.ignore) ? config.ignore : config.ignore === undefined ? [] : [null]).map(entry => {
    try {
      const prefix = new URL(entry)
      prefix.hash = ''
      return typeof entry === 'string' && ['http:', 'https:'].includes(prefix.protocol) ? prefix.href : null
    } catch { return null }
  })
  if (ignore.includes(null)) throw Error('ignore takes a list of absolute http or https URLs: origins or URL prefixes')
  // The page and the declared endpoints are what the run is about. An entry that swallowed one would hide it.
  const recovered = config.recovery?.endpoint === undefined ? null : new URL(config.recovery.endpoint, url)
  const own = [url, endpoint, loadEndpoint, recovered].filter(Boolean).map(target => target.href.split('#')[0])
  const covering = ignore.find(prefix => own.some(href => href.startsWith(prefix)))
  if (covering) throw Error('ignore cannot cover the page, the endpoint or a declared load or recovery endpoint: ' + covering)
  return {url, endpoint, method, steps, timeout, loadEndpoint, ignore}
}

export async function audit(browser, config, scenario, output) {
  if (!cases.includes(scenario)) throw Error('Unknown scenario')
  const {steps} = validate(config)
  const {retry, resend, load, enter, live} = config
  if (scenario === 'back' && !(steps.length && config.back))
    return untested(scenario, 'Needs steps and a back declaration')
  if (scenario === 'interrupt' && !(steps.length && config.interrupt))
    return untested(scenario, 'Needs steps and an interrupt declaration')
  if (scenario === 'retry' && !retry) return untested(scenario, 'Needs a retry declaration')
  if (scenario === 'resend' && !resend) return untested(scenario, 'Needs a resend declaration with a key')
  if (scenario === 'load' && !load) return untested(scenario, 'Needs a load declaration')
  if (scenario === 'enter' && !enter) return untested(scenario, 'Needs an enter declaration')
  if (scenario === 'live' && !live) return untested(scenario, 'Needs a live declaration')
  return run(browser, config, scenario, output, false)
}

// Opens the page the way a scenario does, reads what a flow file has to get right, and activates nothing.
// status is the count of elements the status selector matches at the moment a scenario first reads it.
// action is the count for the action selector, waited for as long as a scenario waits, and null when the flow
// has steps: the action may then belong to a later page. A count of null means the selector could not be used.
// refused lists what the page asked for outside the allowed set while it loaded. loaded is true, or the first
// line of the navigation error, and then nothing is counted. redirected says the navigation left the origin.
export async function probe(browser, config) {
  return run(browser, config, 'normal', undefined, true)
}

// One scenario, or with probing the setup check above. The probe is an early return of the same body, so both
// run behind the same context, proxy and routes.
async function run(browser, config, scenario, output, probing) {
  const {url, endpoint, method, steps, timeout, loadEndpoint, ignore} = validate(config)
  const {retry, resend, load, enter, live} = config
  const keyboard = scenario === 'keyboard', mobile = scenario === 'mobile'
  const delayed = scenario === 'slow' || scenario === 'double'
  let reconciled = null, preserved = null, restored = null, emulated = null
  let attempts = 0, writes = 0, blocked = 0, ignored = 0, failure = null, scanned = false, incomplete = 0
  let phase = scenario === 'load' ? 'Load' : 'Page', committing = false, proxied = 0
  // Recovery evidence. Null means not exercised.
  let valuesKept = null, canUse = null, retried = null, entered = null, same = null, unreadable = false
  let loads = 0, root = null, unrequested = null, skip = null, sameBody = null
  const sent = [], served = [], region = {before:null, shown:null, role:null, ariaLive:null, on:null, persisted:null, stillLive:null}
  // Key values and request bodies stay in these arrays. They never enter the result.
  const keys = [], bodies = []
  const faults = load?.faults ?? kinds
  const faultLabel = {status:'HTTP ' + faultStatus, network:'a dropped connection'}
  // The runner sets the fault, not a request counter, so a page that retries by itself still meets it.
  let fault = scenario === 'load' ? faults[0] : null
  const twice = scenario === 'retry' || scenario === 'resend'
  const noCommit = scenario === 'load' || scenario === 'enter'
  const states = [], focusOrder = [], targets = [], inflight = new Set()
  let violations = [], missed = null
  // The first failure is the root cause. Later ones do not replace it.
  const fail = reason => { failure ??= reason }
  // A text check that failed. When it is the first failure, the result also says which captured state was read
  // and which text the flow file expected there, so a report can set the two side by side.
  const miss = (reason, label, expected) => {
    if (!failure) missed = {label, expected}
    fail(reason)
  }
  // An error this file worded itself. It names the selector and is passed on as it is.
  const named = message => Object.assign(Error(message), {named:true})
  const outside = () => 'Blocked ' + blocked + ' request' + (blocked === 1 ? '' : 's') + ' outside the allowed set'
  const plural = method === 'PATCH' ? 'PATCHes' : method + 's'
  const dropped = href => ignore.some(prefix => href.startsWith(prefix))
  // What was blocked, so a flow can name it under ignore: the origin, or method and path on the page's own origin.
  // No query string and no body. Kept apart from the count, which also covers writes before the commit.
  const refused = new Set()
  const refuse = (target, verb) => refused.add(target.origin === url.origin ? verb + ' ' + target.pathname : target.origin)
  // Every request the route handler lets through, and every redirect hop after it, passes this proxy.
  // Playwright does not route redirect hops, so the origin check has to sit on the network path.
  const proxy = createServer((incoming, outgoing) => {
    proxied++
    let target = null
    try { target = new URL(incoming.url) } catch {}
    // A redirect hop to an ignored URL is dropped here like any other hop. It is counted apart and does not fail the run.
    if (target && dropped(target.href)) {
      ignored++
      return incoming.socket.destroy()
    }
    if (!target || target.origin !== url.origin || incoming.method !== 'GET') {
      blocked++
      if (target) refuse(target, incoming.method)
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
  }).on('connect', (incoming, socket) => {
    // An HTTPS hop shows its host and port only, so only an entry that is a whole origin can match it.
    proxied++
    let hop = null
    try { hop = new URL('https://' + incoming.url) } catch {}
    if (hop && ignore.includes(hop.href)) ignored++
    else {
      blocked++
      if (hop) refused.add(hop.origin)
    }
    socket.destroy()
  })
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
      if (scenario === 'load' && request.method() === 'GET' && target.href === loadEndpoint.href) {
        loads++
        const note = fault === 'status' ? 'status ' + faultStatus : fault
        if (note && !served.includes(note)) served.push(note)
        if (fault === 'status') return route.fulfill({ status: faultStatus, json: {} })
        if (fault === 'network') return route.abort('failed')
        return route.continue()
      }
      if (config.recovery && request.method() === 'GET' &&
          target.href === new URL(config.recovery.endpoint,url).href && target.origin === url.origin)
        return route.fulfill({ json: writes ? config.recovery.committed : config.recovery.empty })
      if (target.href === endpoint.href && request.method() === method) {
        if (!committing) {
          blocked++
          fail(phase + ' wrote before commit')
          return route.abort()
        }
        attempts++
        if (scenario === 'resend') {
          const inHeader = resend.key.header !== undefined
          const name = resend.key.header ?? resend.key.body
          let value, opaque = false
          if (inHeader) value = request.headers()[name.toLowerCase()]
          else try {
            // Own fields of an object body only. An inherited member such as constructor is not a sent key.
            const body = request.postDataJSON()
            if (plain(body) && Object.hasOwn(body, name)) value = body[name]
          } catch { opaque = unreadable = true }
          const key = value === undefined || value === null ? ''
            : typeof value === 'object' ? JSON.stringify(value)
            // The text a browser sends for an unset variable or a plain object. Every order would share it.
            : ['undefined', 'null', '[object Object]'].includes(value) ? '' : String(value)
          keys.push(key)
          // A multipart boundary differs per request, so those bodies cannot be compared.
          bodies.push(request.headers()['content-type']?.startsWith('multipart/') ? null : request.postData())
          if (attempts === 2 && !unreadable && bodies[0] !== null && bodies[1] !== null) sameBody = bodies[0] === bodies[1]
          // Null when the body could not be read: the key was not seen missing.
          sent.push(opaque ? null : key !== '')
          if (!key && !opaque)
            fail('Declared key missing from attempt ' + attempts + ': ' + (inHeader ? 'header ' : 'body field ') + name)
          if (attempts === 1) {
            writes++
            return route.abort('failed')
          }
          const both = keys[0] !== '' && key !== ''
          if (both) same = same !== false && keys[0] === key
          if (both && keys[0] !== key) fail('Resend carried a different key than the first attempt')
          // Simulated server that deduplicates on the declared key. An assumption of the mock, not a fact about a backend.
          if (!(both && keys[0] === key)) writes++
          return route.fulfill({ json: config.success ?? {ok:true} })
        }
        if (delayed) await new Promise(done => setTimeout(done, delay))
        if (scenario === 'reject' || (scenario === 'retry' && attempts === 1))
          return route.fulfill({ status: 422, json: config.failure ?? {ok:false} })
        writes++
        if (scenario === 'lost') return route.abort('failed')
        return route.fulfill({ json: config.success ?? {ok:true} })
      }
      // A browser sends patch as it is written, in lower case. It is a write all the same.
      const write = methods.includes(request.method().toUpperCase())
      // The endpoint was written with a method the flow does not declare. Named here, since the count alone would not say it.
      if (target.href === endpoint.href && write) {
        blocked++
        fail('Write to the endpoint used ' + request.method() + ', the flow declares ' + method)
        return route.abort()
      }
      // A write to the endpoint's path with another query string is not the declared write either. It is named
      // before ignore is read and is not listed as refused: an ignore entry cannot make the write under test pass.
      // The query string is not copied into the reason.
      if (target.origin === endpoint.origin && target.pathname === endpoint.pathname && write) {
        blocked++
        fail('Write to the endpoint path used another query string than the flow declares')
        return route.abort()
      }
      // Dropped like any other request outside the allowed set, but declared by the flow, so it does not fail the run.
      if (dropped(target.href)) {
        ignored++
        return route.abort()
      }
      if (target.origin === url.origin && request.method() === 'GET')
        return route.continue()
      blocked++
      refuse(target, request.method())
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
    // The flow's timeout is for status texts and actions. A document, a reload or a history step gets at least
    // five seconds, the wait the check command already gives the first request.
    page.setDefaultNavigationTimeout(Math.max(timeout, 5000))
    let loaded = true
    if (probing) await page.goto(url.href).catch(error => { loaded = String(error.message).split('\n')[0] })
    else await page.goto(url.href)
    if (!proxied) throw Error('Browser ignored the per-context proxy, so redirects cannot be checked')
    if (probing) {
      const matches = selector => page.locator(selector).count().catch(() => null)
      let status = null, action = null
      if (loaded === true) {
        status = await matches(config.status)
        if (!steps.length) {
          const end = Date.now() + timeout
          do {
            action = await matches(config.action)
            if (action === 1 || action === null) break
            await page.waitForTimeout(50).catch(() => {})
          } while (Date.now() < end)
        }
      }
      await Promise.all(inflight)
      return {status, action, refused:[...refused].sort(), loaded, redirected:loaded !== true && blocked > 0}
    }
    // optional: a status that is evidence only. Any count but one reads as missing and sets no failure.
    const read = async (selector, optional) => {
      const element = page.locator(selector)
      const matches = await element.count()
      if (matches !== 1) {
        if (optional) return {text:null, visible:false}
        // A blocked navigation leaves no page to read. Name the block, not the missing element.
        if (blocked) fail(outside())
        fail('Status selector must match exactly one element, matched ' + matches + ': ' + selector)
        return {text:null, visible:false}
      }
      return {text:await element.innerText(), visible:await element.isVisible()}
    }
    // True when the selector matches exactly one visible, enabled element within the timeout. Never throws.
    const usable = async selector => {
      const locator = page.locator(selector)
      const end = Date.now() + timeout
      do {
        try {
          if (await locator.count() === 1 && await locator.isVisible() && await locator.isEnabled()) return true
        } catch {}
        await page.waitForTimeout(50).catch(() => {})
      } while (Date.now() < end)
      return false
    }
    const capture = async (label, selector = config.status, optional = false) => {
      states.push({label, ...await read(selector, optional)})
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
    const valued = pairs => pairs.every(([s,v]) => document.querySelector(s)?.value === v)
    const kept = (pairs = filled) => holds(valued, pairs)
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
      if (!await focused(locator)) throw named('Unreachable in 30 tabs: ' + selector)
    }
    // Returns false when the action cannot be used as configured. Sets failure.
    // An action that could not be activated at all throws, and the error names the selector and how many elements
    // it matches now. The browser's own message is not passed on: it says nothing about the flow file.
    const activate = async (selector, commit) => {
      try { return await press(selector, commit) } catch (error) {
        if (error.named) throw error
        const matches = await page.locator(selector).count().catch(() => null)
        throw named('Action ' + JSON.stringify(selector) + (matches === 0 ? ' matches 0 elements'
          : matches > 1 ? ' matches ' + matches + ' elements, it must match exactly one'
          : ' could not be activated within ' + timeout + ' ms'))
      }
    }
    const press = async (selector, commit) => {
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
    // The load scenario judges load.status only. A failed load may replace the page and the top-level status with it.
    await capture('initial', config.status, scenario === 'load')
    if (scenario === 'nocolor') emulated = await page.evaluate(() => matchMedia('(forced-colors: active)').matches)
    const stepStatus = step => step.status ?? config.status
    // Enter stops in the first step that fills the declared field, before that step's action.
    const stop = scenario === 'enter' ? steps.findIndex(s => Object.hasOwn(s.fill ?? {}, enter.field)) : -1
    for (const [index, step] of (scenario === 'load' ? [] : steps).entries()) {
      if (failure) break
      phase = 'Step ' + (index + 1)
      for (const [selector, value] of Object.entries(step.fill ?? {})) {
        try {
          if (keyboard) {
            await tabTo(page.locator(selector), selector)
            await page.keyboard.press('ControlOrMeta+A')
            // Typing an empty string types nothing, so delete the selection to match fill('').
            if (value === '') await page.keyboard.press('Backspace')
            else await page.keyboard.type(value)
          } else await page.locator(selector).fill(value)
        } catch (error) {
          if (error.named) throw error
          throw named('Field ' + JSON.stringify(selector) + ' could not be filled within ' + timeout + ' ms')
        }
      }
      if (index === stop) break
      if (!await activate(step.action, false)) break
      const reached = await reaches(stepStatus(step), step.expected)
      await capture('step-' + (index + 1), stepStatus(step))
      if (!reached) miss('Step ' + (index + 1) + ' did not reach expected status', 'step-' + (index + 1), step.expected)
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
    if (scenario === 'load') {
      const where = load.status ?? config.status
      for (const [index, kind] of faults.entries()) {
        if (failure) break
        // The first fault is served during the page load that already ran.
        const before = index ? loads : 0
        if (index) {
          fault = kind
          await page.reload()
        }
        const shown = await reaches(where, load.failed)
        // Read again after a pause. A cleanup that replaces the failure text is caught here.
        if (shown) await page.waitForTimeout(settle)
        const stayed = shown && await reaches(where, load.failed)
        await capture('failed-' + kind, where)
        const state = states.at(-1)
        // No request under this fault means the fault was never met. That is untested, not a failure.
        if (loads === before) {
          unrequested = 'Page did not request the load endpoint' + (index ? ' after reload under ' + faultLabel[kind] : '')
          break
        }
        if (!stayed) fail((load.empty !== undefined && state.text?.trim() === load.empty
          ? 'Failed load shown as the empty state on '
          : shown ? 'Load failure text replaced on ' : 'Load failure text not shown on ') + faultLabel[kind])
        else if (!state.visible) fail('Load failure text not visible on ' + faultLabel[kind])
      }
      if (!failure && !unrequested && load.retry) {
        retried = false
        if (!await usable(load.retry)) fail('Load retry action not usable: ' + load.retry)
        else {
          fault = null
          const before = loads
          const clicked = await page.locator(load.retry).click().then(() => true, () => false)
          if (!clicked) fail('Load retry action not usable: ' + load.retry)
          else {
            const reached = await reaches(where, load.loaded)
            await capture('reloaded', where)
            // The loaded text counts only with a new GET. Text set without a request is not a reload.
            if (loads === before) fail('Load retry sent no request')
            else if (!reached) fail('Loaded text not shown after retry')
            else if (!states.at(-1).visible) fail('Loaded text not visible after retry')
            else retried = true
          }
        }
      }
    }
    if (!failure && scenario === 'enter') {
      const field = page.locator(enter.field)
      const matches = await field.count()
      const selector = (steps[stop] ?? last)?.status ?? config.status
      entered = {field:enter.field, step:stop < 0 ? null : stop + 1, status:null}
      const visible = matches === 1 && await field.isVisible()
      if (matches !== 1) fail('Enter field must match exactly one element, matched ' + matches + ': ' + enter.field)
      // No step shows the field under this selector string, so the harness could not reach it. Not a page defect.
      else if (!visible && stop < 0 && steps.length)
        skip = 'No step fills the enter field and it is not visible after the last step: ' + enter.field
      else if (!visible) fail('Enter field not visible: ' + enter.field)
      else if (!await field.evaluate(el => el.matches('input:enabled:read-write, textarea:enabled:read-write')))
        fail('Enter field is not an editable text input or textarea: ' + enter.field)
      else {
        // committing stays false, so a POST to the endpoint is blocked and named until the run ends.
        phase = 'Enter in ' + enter.field
        // The browser submits nothing from an input while its form is invalid or its first submit button is disabled.
        // Without a write that says nothing about Enter in a complete form. Read without firing invalid events.
        const held = await field.evaluate(el => {
          if (!el.form || el.tagName !== 'INPUT') return false
          const button = [...document.querySelectorAll('button, input')]
            .find(node => node.form === el.form && ['submit', 'image'].includes(node.type))
          return Boolean(button?.matches(':disabled')
            || (!el.form.noValidate && !button?.formNoValidate && el.form.matches(':invalid')))
        })
        if (held) skip = 'Form invalid or its submit button disabled at Enter: ' + enter.field
        await field.press('Enter')
        await page.waitForTimeout(settle)
        // Recorded, not judged: Enter may advance the flow and unmount this status. A write is caught by the route.
        await capture('enter', selector, true)
        entered.status = states.at(-1).text
      }
    }
    if (!failure && scenario === 'live') {
      const status = page.locator(config.status)
      const matches = await status.count()
      // A status element that is absent now cannot be a region that exists before its text.
      if (matches === 1) root = await page.evaluateHandle(liveRegion, {selector:config.status}).catch(() => null)
      if (matches > 1) fail('Status selector must match exactly one element, matched ' + matches + ': ' + config.status)
      else {
        // checkVisibility is false for display none and visibility hidden, true for an empty rendered node.
        const found = root && await root.evaluate((node, selector) => node && {role:node.getAttribute('role'),
          ariaLive:node.getAttribute('aria-live'), on:node === document.querySelector(selector) ? 'self' : 'ancestor',
          shown:node.checkVisibility({visibilityProperty:true})}, config.status)
        Object.assign(region, {before:Boolean(found)}, found)
        if (!found) fail('Status has no live region before the commit: ' + config.status)
        else if (!region.shown) skip = 'Live region hidden before the commit, not comparable'
      }
    }
    const compare = async () => {
      // Null when the document was replaced and the handle is stale.
      const now = await page.evaluate(liveRegion, {selector:config.status, root}).catch(() => null)
      // A status that is gone was not moved out of the region. An earlier reading stays.
      if (now === undefined) return
      region.persisted = now && now.holds
      // Judged only while the region holds the status. Otherwise the first reason already says it.
      region.stillLive = now?.holds ? now.live : null
    }
    const first = {lost:'lost', reject:'reject', retry:'reject', resend:'lost'}[scenario]
    let expected = config.expected?.[first ?? scenario] ?? config.expected?.normal
    const second = scenario === 'resend' ? resend.expected ?? config.expected?.normal : config.expected?.normal
    if (!noCommit && (!expected || (first && !config.expected[first]) || (twice && !second)))
      throw Error(missing)
    let terminal = null
    if (!failure && twice) {
      const rejected = scenario === 'retry'
      const again = (rejected ? retry : resend).action ?? config.action
      // Only values still in the page can be seen to survive. A wizard may have unmounted the fields of earlier steps.
      const held = (rejected ? retry : resend).values === false ? []
        : await page.evaluate(pairs => pairs.filter(([s,v]) => document.querySelector(s)?.value === v), filled)
      const judged = held.length > 0
      committing = true
      if (await activate(config.action, false)) {
        const shown = await reaches(config.status, expected)
        await capture(rejected ? 'rejected' : 'lost')
        const message = rejected ? 'Rejection text' : 'Lost response text'
        if (!shown) miss(message + ' not shown', states.at(-1).label, expected)
        else if (!states.at(-1).visible) fail(message + ' not visible')
        const wiped = rejected ? 'Rejected submit did not keep entered values' : 'Lost response did not keep entered values'
        if (!failure && judged) {
          valuesKept = await kept(held)
          if (!valuesKept) fail(wiped)
        }
        const ready = !failure && await usable(again)
        // Second read, right before the second activation. A wipe that lands after the message is caught here.
        if (ready && judged && !(valuesKept = await page.evaluate(valued, held).catch(() => false))) fail(wiped)
        // A write that came before the second activation is not its result.
        if (attempts > 1) fail('Second ' + method + ' sent before the ' + (rejected ? 'retry' : 'resend') + ' action')
        if (!failure) {
          canUse = ready && await activate(again, false).catch(() => false)
          if (!canUse) fail((rejected ? 'Retry action not usable after rejection: '
            : 'Resend action not usable after a lost response: ') + again)
          else {
            expected = second
            const reached = await reaches(config.status, expected)
            await capture('final')
            terminal = states.at(-1)
            if (!reached && attempts >= 2) miss('Terminal status text not shown', 'final', expected)
            else if (!reached) fail(rejected ? 'Retry sent no request' : 'Resend sent no request')
          }
        }
      }
    }
    const commits = !failure && !twice && !noCommit
    // Only now may the endpoint be written. The flag goes up before the action so its POST counts.
    if (commits) committing = true
    if (commits && await activate(config.action, true)) {
      if (delayed) await capture('pending')
      // The delayed response cannot arrive inside a timeout shorter than the delay, so wait for both.
      const reached = await reaches(config.status, expected, timeout + (delayed ? delay : 0))
      await capture('final')
      terminal = states.at(-1)
      // A replaced document leaves a stale handle. That reads as not comparable, not as replaced.
      if (root) await compare()
      if (!reached) miss('Terminal status text not shown', 'final', expected)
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
    // Second read at the end of the run. A status re-rendered out of the region after the result is caught here,
    // as is a region that lost its role or aria-live after the result.
    if (region.persisted === true && region.stillLive === true) await compare()
    // Let delayed handlers finish so attempts, writes and blocked describe the whole run.
    await Promise.all(inflight)
    const pending = states.find(s => s.label === 'pending')
    const undersized = targets.filter(t => t.belowMinimum && !t.spacing)
    if (undersized.length) fail('Target under 24 by 24 CSS px without spacing: ' + undersized[0].selector)
    const posts = twice ? 2 : noCommit ? 0 : 1
    const due = scenario === 'reject' || noCommit ? 0 : 1
    // Every reason for a fail gets a message. Order runs from cause to symptom.
    if (failure?.startsWith('Blocked ')) failure = outside()
    if (blocked) fail(outside())
    if (attempts !== posts)
      fail('Expected ' + posts + ' ' + (posts === 1 ? method : plural) + ' to the endpoint, counted ' + attempts)
    // Without a readable key the mock cannot deduplicate, so its write count is not judged.
    if (writes !== due && !unreadable) fail('Expected ' + due + ' simulated write' + (due === 1 ? '' : 's') + ', counted ' + writes)
    // The same reason covers a pending text that is there and not visible. Then the texts do not differ,
    // and there is nothing to set side by side. A status element that was gone at that read has no text,
    // and read has already named the selector as the reason.
    if (pending && typeof pending.text === 'string' && pending.text.trim() !== config.expected.pending)
      miss('Pending status text not shown', 'pending', config.expected.pending ?? null)
    else if (pending && !pending.visible) fail('Pending status text not shown')
    if (terminal && terminal.text?.trim() !== expected) miss('Terminal status text not shown', 'final', expected)
    if (terminal && !terminal.visible) fail('Terminal status not visible')
    if (region.persisted === false) fail('Result is not inside the live region present before the commit: ' + config.status)
    if (region.stillLive === false)
      fail('Live region present before the commit is no longer the live region of the status at the result: ' + config.status)
    let passed = !failure && attempts === posts && writes === due
      && !blocked && reconciled !== false && preserved !== false && restored !== false
      && (noCommit || (terminal?.visible === true && terminal.text.trim() === expected))
      && (!pending || (pending.visible && pending.text.trim() === config.expected.pending))
    const result = {scenario, attempts, writes, reconciled, preserved, restored, blocked, states}
    // Present only when the flow declares ignore, and only when something was refused.
    if (ignore.length) result.ignored = ignored
    if (refused.size) result.refused = [...refused].sort().slice(0, 20)
    if (keyboard) result.focusOrder = focusOrder
    if (mobile) result.targets = targets
    if (scenario === 'nocolor') {
      result.emulated = emulated
      if (!emulated && passed) { passed = null; result.untested = 'Forced colors emulation not active' }
    }
    if (twice) Object.assign(result, {kept:valuesKept, usable:canUse})
    if (scenario === 'resend') {
      result.key = {in:resend.key.header !== undefined ? 'header' : 'body', name:resend.key.header ?? resend.key.body, sent, same, sameBody}
      if (unreadable && !failure) { passed = null; result.untested = 'Request body not readable as JSON or form fields' }
    }
    if (scenario === 'load') {
      Object.assign(result, {loads, faults:served, retried})
      if (unrequested && !failure) { passed = null; result.untested = unrequested }
    }
    if (scenario === 'enter') result.entered = entered
    if (scenario === 'live') {
      result.live = region
      if ((region.persisted !== true || region.stillLive !== true) && !failure) {
        passed = null
        result.untested = 'Page changed between commit and result, live region not comparable'
      }
    }
    if (skip && !failure) { passed = null; result.untested = skip }
    if (failure) result.failure = failure
    if (missed) result.missed = missed
    return {...result, passed, scanned, violations, incomplete}
  } finally {
    // The proxy is closed whatever the context does. Closing the context throws when the browser is already gone,
    // and a proxy left listening would keep the process alive.
    try { await context?.close() } finally {
      proxy.closeAllConnections()
      proxy.close()
    }
  }
}

// node scripts/audit-flow.mjs [flow.json] is the earlier way to run a check. It is the check command of cli.mjs,
// with the repository's sample flow when none is named.
// No await at the top level: cli.mjs imports this module, and each would wait for the other.
if (isMain(import.meta.url)) import('./cli.mjs')
  .then(({ main, finish }) => main(['check', ...process.argv.slice(2)], {fallback: 'evals/flow.json'}).then(finish))
