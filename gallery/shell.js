// The page around the two examples, and the simulated server that answers them.
// Nothing here talks to a network: no request is made, and the page's policy would refuse one.
(() => {
  const card = document.querySelector('.card[data-card]')
  if (!card) return
  const data = JSON.parse(document.querySelector('#gallery-data').textContent)
  const slots = ['a', 'b']
  const version = Object.fromEntries(slots.map(slot => [slot, card.querySelector('.version[data-slot=' + slot + ']')]))
  const frame = slot => version[slot].querySelector('iframe')
  const summary = card.querySelector('.summary')
  const controls = [...card.querySelectorAll('[data-do]')]
  const sleep = ms => new Promise(done => setTimeout(done, ms))
  const plural = (count, word) => count + ' ' + word + (count === 1 ? '' : 's')

  // Session storage when the browser allows it, memory when it does not. Gone when the tab closes.
  const memory = new Map()
  const session = {
    get(key) { try { return sessionStorage.getItem(key) } catch { return memory.get(key) ?? null } },
    set(key, value) { try { sessionStorage.setItem(key, value) } catch { memory.set(key, value) } },
    remove(key) { try { sessionStorage.removeItem(key) } catch { memory.delete(key) } },
    keys() { try { return Object.keys(sessionStorage) } catch { return [...memory.keys()] } }
  }
  // One store per page. The index and the page of the first card show the same pair, and a play on one of them
  // must not open the other one already played.
  const prefix = 'ptb:' + location.pathname + ':' + data.id + ':'
  const key = (slot, name) => prefix + slot + ':' + name
  const empty = () => ({writes: 0, records: 0, keys: [], loads: 0, failed: 0, log: []})
  const load = slot => { try { return JSON.parse(session.get(key(slot, '@server'))) || empty() } catch { return empty() } }
  const save = (slot, state) => session.set(key(slot, '@server'), JSON.stringify(state))

  const armed = {a: null, b: null}, pending = {a: 0, b: 0}, heights = {a: 0, b: 0}
  // waiting holds, per example, everyone who waits for it to finish loading.
  const waiting = {a: [], b: []}
  let said = {a: [], b: []}, loading = 0, playing = false, epoch = 0, quiet = null, spoken = '', told = ''
  const json = (body, status = 200) => new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json'}})
  const dropped = () => new TypeError('Failed to fetch')
  // A fault is used up by the first request it applies to, once per example.
  const take = (slot, fault) => {
    if (armed[slot] !== fault) return false
    armed[slot] = null
    return true
  }

  // What the examples reach in place of a network.
  window.playTheBug = {
    css: data.css,
    storage: slot => ({
      getItem: name => session.get(key(slot, name)),
      setItem: (name, value) => session.set(key(slot, name), String(value)),
      removeItem: name => session.remove(key(slot, name))
    }),
    moved: (slot, hash) => session.set(key(slot, '@hash'), hash),
    announced(slot, text) { said[slot].push(text); touch() },
    changed: () => touch(),
    sized(slot, height) {
      heights[slot] = Math.max(heights[slot], Math.ceil(height))
      // Both examples get the height of the taller one and never shrink, so the two panels stay level.
      const tallest = Math.max(heights.a, heights.b)
      for (const each of slots) frame(each).style.height = tallest + 'px'
    },
    ready(slot) {
      for (const done of waiting[slot].splice(0)) done()
      touch()
    },
    // The simulated server. It mirrors the mock of the runner: the same delay before a save is answered, a
    // rejection with HTTP 422, a write whose reply is lost, a list load that fails. It stores one record per
    // key. That is an assumption of this simulation, not a fact about any backend.
    async request(slot, url, init) {
      const path = new URL(url, location.href).pathname
      const method = (init.method || 'GET').toUpperCase()
      const began = epoch
      if (path === '/recent' && method === 'GET') {
        const state = load(slot)
        const failed = take(slot, 'load')
        state.loads++
        if (failed) state.failed++
        // Every order form asks for this list when it loads. Only the card about the list shows it in the log.
        if (data.server === 'loads')
          state.log.push('GET /recent \u2192 answered ' + (failed ? data.faultStatus : '200 with ' + plural(JSON.parse(data.recent).items.length, 'item')))
        save(slot, state)
        touch()
        return failed ? json({}, data.faultStatus) : new Response(data.recent, {status: 200, headers: {'Content-Type': 'application/json'}})
      }
      if (path === '/status' && method === 'GET') return json({ok: load(slot).records > 0})
      if (path === '/save' && method === 'POST') {
        const sent = new Headers(init.headers || {}).get('Idempotency-Key')
        pending[slot]++
        touch()
        await sleep(data.delay)
        pending[slot]--
        // The example was started over while this save was on its way.
        if (began !== epoch) throw dropped()
        const state = load(slot)
        state.writes++
        const label = 'POST /save' + (data.keys && sent ? ', key \u2026' + sent.slice(-4) : '') + ' \u2192 '
        if (take(slot, 'reject')) {
          state.log.push(label + 'answered 422, stored nothing')
          save(slot, state)
          touch()
          return json({ok: false}, 422)
        }
        const repeat = Boolean(sent) && state.keys.includes(sent)
        if (!repeat) state.records++
        state.keys.push(sent || '')
        const lost = take(slot, 'lost')
        state.log.push(label + (repeat ? 'same key, no new record' : 'stored record ' + state.records) + (lost ? ', reply lost' : ''))
        save(slot, state)
        touch()
        if (lost) throw dropped()
        return json({ok: true})
      }
      return json({}, 404)
    }
  }

  const within = slot => { try { return frame(slot).contentDocument } catch { return null } }
  const read = (slot, row) => {
    if (row.announced) return said[slot].join(', ')
    const node = within(slot)?.querySelector(row.text || row.value)
    return node ? (row.value ? node.value : node.innerText.trim()) : ''
  }
  const head = state => data.server === 'loads'
    ? (state.loads ? 'answered ' + plural(state.loads, 'list request') + ', ' + state.failed + ' with HTTP ' + data.faultStatus : 'received no list request')
    : (state.writes ? 'received ' + plural(state.writes, 'write') + ' and stored ' + plural(state.records, 'record') : 'received no write')
  const sameKey = state => state.writes < 2 ? '' : String(state.keys.every(sent => sent && sent === state.keys[0]))

  function render() {
    for (const slot of slots) {
      const state = load(slot), root = version[slot]
      for (const row of data.rows) {
        const cell = root.querySelector('.row[data-key=' + row.key + '] .value')
        const raw = read(slot, row)
        cell.dataset.raw = raw
        cell.textContent = raw || (row.value ? '(empty)' : row.announced ? 'nothing' : '(nothing)')
      }
      root.querySelector('.server .value').textContent = head(state)
      const log = root.querySelector('.log')
      if (log.children.length !== state.log.length)
        log.replaceChildren(...state.log.map(line => Object.assign(document.createElement('li'), {textContent: line})))
      Object.assign(root.dataset, {writes: state.writes, records: state.records, loads: state.loads, failed: state.failed,
        sameKey: sameKey(state), announced: JSON.stringify(said[slot])})
    }
    for (const button of controls) {
      if (button.dataset.do === 'arm') button.setAttribute('aria-pressed', String(slots.some(slot => armed[slot] === button.dataset.fault)))
      button.setAttribute('aria-disabled', String(playing))
      if (button.dataset.do === 'play') button.textContent = playing ? 'Playing\u2026' : 'Play it for me'
    }
    card.dataset.busy = String(busy())
    card.dataset.playing = String(playing)
  }

  const busy = () => playing || loading > 0 || pending.a + pending.b > 0
  const typing = () => slots.some(slot => ['INPUT', 'TEXTAREA'].includes(within(slot)?.activeElement?.tagName))
  const sentence = slot => {
    const rows = data.rows.map(row => {
      const raw = read(slot, row)
      return row.say + ' ' + (raw ? '\u201c' + raw + '\u201d' : 'nothing')
    })
    return version[slot].dataset.label + ': ' + rows.join(', ') + '; the simulated server ' + head(load(slot)) + '.'
  }
  // Called on every change. The panels follow at once. The sentence under the pair, which is announced, follows
  // when things have been still for a moment, and not while someone is typing in an example.
  function touch() {
    card.dataset.quiet = 'false'
    render()
    clearTimeout(quiet)
    const settle = () => {
      if (busy()) return void (quiet = setTimeout(settle, 100))
      render()
      const state = slots.map(slot => session.get(key(slot, '@server'))).join()
      if (!spoken.startsWith('The play stopped') && (state !== told || !typing())) {
        told = state
        say(...slots.map(sentence))
      }
      card.dataset.quiet = 'true'
    }
    quiet = setTimeout(settle, 400)
  }
  // One line per version. The region is a status, so a change is announced without moving the focus.
  const say = (...lines) => {
    if (lines.join(' ') === spoken) return
    spoken = lines.join(' ')
    summary.replaceChildren(...lines.map(line => Object.assign(document.createElement('span'), {textContent: line + ' '})))
  }

  // Loads both examples. fresh puts a new frame in place of the old one, so nothing of the earlier page is left.
  async function open({fresh = false, reload = false} = {}) {
    loading++
    touch()
    await Promise.all(slots.map(slot => new Promise(done => {
      waiting[slot].push(done)
      let target = frame(slot)
      if (reload) return target.contentWindow.location.reload()
      if (fresh) {
        const next = target.cloneNode()
        target.replaceWith(next)
        target = next
      }
      target.src = target.dataset.src + (session.get(key(slot, '@hash')) || '')
    })))
    loading--
    touch()
  }

  function reset() {
    epoch++
    for (const name of session.keys()) if (name.startsWith(prefix)) session.remove(name)
    for (const slot of slots) armed[slot] = null
    said = {a: [], b: []}
    spoken = ''
    return open({fresh: true})
  }

  const arm = fault => {
    for (const slot of slots) armed[slot] = fault
    touch()
  }

  // One step of the play, done in both examples at once.
  async function step(move) {
    if (move.arm) return arm(move.arm)
    if (move.reload) return open({reload: true})
    await Promise.all(slots.map(async slot => {
      const find = selector => within(slot)?.querySelector(selector)
      if (move.wait) {
        for (const end = Date.now() + 5000; Date.now() < end; await sleep(50))
          if (find(move.wait)?.innerText.trim() === move.text) return
        throw Error('an example did not show \u201c' + move.text + '\u201d')
      }
      const selector = move.fill || move.click || move.double || move.in
      const node = find(selector)
      if (!node) throw Error('an example has no ' + selector)
      if (move.fill) {
        node.value = move.value
        node.dispatchEvent(new Event('input', {bubbles: true}))
      } else if (move.click) node.click()
      else if (move.double) {
        node.click()
        await sleep(data.gap)
        node.click()
      } else if (move.press) {
        node.focus()
        for (const type of ['keydown', 'keyup']) node.dispatchEvent(new KeyboardEvent(type, {key: move.press, bubbles: true, cancelable: true}))
      }
    }))
  }

  async function play(button) {
    playing = true
    // Where the visitor went on this page while the play ran, if anywhere. An example that takes the focus
    // raises no such event here, so this is the visitor's own move.
    let moved = null
    const follow = event => { if (event.target !== button) moved = event.target }
    document.addEventListener('focusin', follow)
    touch()
    try {
      await reset()
      for (const move of data.steps) {
        await sleep(move.wait ? 0 : data.pace)
        await step(move)
      }
      // Let a save that is still on its way come back before the result is read.
      await sleep(data.settle)
      while (pending.a + pending.b > 0) await sleep(50)
      playing = false
    } catch (error) {
      playing = false
      say('The play stopped: ' + error.message + '. Choose Start over to try again.')
    }
    document.removeEventListener('focusin', follow)
    // The examples take the focus when they move between steps. It goes back to the button that was pressed,
    // or to where the visitor went in the meantime. A visitor who moved on and still has the focus keeps it.
    const active = document.activeElement
    const taken = !active || active === document.body || slots.some(slot => active === frame(slot))
    if (taken || !moved) (moved?.isConnected ? moved : button).focus()
    touch()
  }

  for (const button of controls) button.addEventListener('click', () => {
    if (playing) return
    const action = button.dataset.do
    if (action === 'play') play(button)
    else if (action === 'reset') reset()
    else if (action === 'reload') open({reload: true})
    else if (action === 'arm') arm(slots.some(slot => armed[slot] === button.dataset.fault) ? null : button.dataset.fault)
  })

  open()
})()
