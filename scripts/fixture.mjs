import { createServer } from 'node:http'
import { isMain } from './main.mjs'

// One Save button. broken leaves the button enabled while the save is pending, so a double click sends two writes.
// method, head and boot are empty for the two pages the demo uses, so those pages stay as they were.
const single = (broken, {method = 'POST', head = '', boot = ''} = {}) => `<!doctype html><html lang="en">
      <meta name="viewport" content="width=device-width, initial-scale=1"><title>Save test</title>${head}
      <main><h1>Draft</h1><button id="save">Save</button>
      <p role="status" id="status">Ready</p></main>
      <script>${boot}
      const button = document.querySelector('#save')
      const message = document.querySelector('#status')
      if (sessionStorage.getItem('attempt')) {
        button.disabled = true
        fetch('/status').then(r=>r.json()).then(data=>{
          if (data.ok) message.textContent = 'Saved'
        })
      }
      button.onclick = async () => {
        ${broken ? '' : 'button.disabled = true'}
        sessionStorage.setItem('attempt','1')
        message.textContent = 'Saving…'
        try {
          const response = await fetch('/save',{method:'${method}'})
          message.textContent = response.ok ? 'Saved' : 'Rejected. Correct input.'
          if (!response.ok) { sessionStorage.removeItem('attempt'); button.disabled = false }
        } catch { message.textContent = 'Outcome unknown. Check status.' }
      }
      </script></html>`

// Not broken. The same Save button on a page that writes with PUT and asks two other origins for a stylesheet,
// a script and a beacon. A flow reaches it with method and ignore. The hosts end in .invalid, a reserved name
// that never resolves, and the runner drops the requests before any lookup.
const outside = single(false, {method:'PUT',
  head:`
      <link rel="stylesheet" href="https://cdn.example.invalid/app.css">
      <script src="https://cdn.example.invalid/app.js"></script>`,
  boot:`
      navigator.sendBeacon('https://stats.example.invalid/collect')`})

// Synthetic three-step order. Variants break one behavior each:
// forgetful keeps step and values in memory only, valueless keeps the step but drops values on reload,
// puts a banner over the page on narrow screens,
// small crowds two undersized targets, coloronly reports success by color without text,
// wiping clears the fields after a failed or lost send, stuck leaves the action disabled after a rejection,
// rekeyed sends a new attempt key on every send, keyless sends none,
// hollow shows a failed load as the empty state, netblind handles HTTP errors but not a dropped connection,
// deadend shows the load error without the retry control, eager sends the order on Enter in a field,
// mute drops the live region role from the status, swap replaces the status node together with the result,
// demote removes the role from the status right before the result is written.
// advancing is not broken: Enter in a field moves to the next step and unmounts the step text, without a write.
const variants = ['forgetful', 'valueless', 'covered', 'small', 'coloronly',
  'wiping', 'stuck', 'rekeyed', 'keyless', 'hollow', 'netblind', 'deadend', 'eager', 'mute', 'swap', 'demote', 'advancing']
const wizard = variant => `<!doctype html><html lang="en">
      <meta name="viewport" content="width=device-width, initial-scale=1"><title>Order test</title>
      <style>
      body { font: 1rem/1.5 system-ui, sans-serif; margin: 1rem }
      label { display: block }
      input, button { font: inherit; padding: .5rem .75rem; margin: .5rem 0 }
      ${variant === 'small' ? '#save, #help { padding: 0; margin: 0 2px 0 0; width: 16px; height: 16px; font-size: 8px; overflow: hidden }' : ''}
      ${variant === 'covered' ? '@media (max-width: 480px) { #banner { position: fixed; inset: 0; background: Canvas } }' : ''}
      </style>
      <main><h1>Synthetic order</h1><p id="step">Step 1 of 3</p>
      <section id="s1"><h2 tabindex="-1">Recipient</h2>
        <label for="name">Name</label><input id="name" autocomplete="off">
        <button id="next1" type="button">Next</button></section>
      <section id="s2" hidden><h2 tabindex="-1">Quantity</h2>
        <label for="qty">Units</label><input id="qty" inputmode="numeric" autocomplete="off">
        <button id="next2" type="button">Review</button></section>
      <section id="s3" hidden><h2 tabindex="-1">Review</h2><p id="summary"></p>
        <button id="save" type="button">Place order</button>
        <button id="again" type="button" hidden>Send the same order again</button>
        ${variant === 'small' ? '<button id="help" type="button" aria-label="Help">?</button>' : ''}</section>
      <p ${variant === 'mute' ? '' : 'role="status" '}id="status">Ready</p>
      <p id="recent">Loading recent orders…</p>
      <button id="reload" type="button" hidden>Try again</button>
      ${variant === 'covered' ? '<p id="banner">Synthetic notice</p>' : ''}</main>
      <script>
      const keep = ${variant !== 'forgetful'}
      const keepValues = ${!['forgetful', 'valueless'].includes(variant)}
      const one = id => document.querySelector('#' + id)
      const button = one('save'), again = one('again'), message = one('status')
      const fields = ['name','qty'].map(one)
      const recent = one('recent'), reload = one('reload')
      const show = (n, focus) => {
        for (const i of [1,2,3]) one('s' + i).hidden = i !== n
        const label = one('step')
        if (label) label.textContent = 'Step ' + n + ' of 3'
        one('summary').textContent = fields[1].value + ' units for ' + fields[0].value
        if (focus) one('s' + n).querySelector('h2').focus()
      }
      const go = n => { if (keep) location.hash = 'step-' + n; else show(n, true) }
      const fromHash = () => Number(location.hash.slice(6)) || 1
      for (const field of fields) {
        if (keepValues) field.value = sessionStorage.getItem(field.id) ?? ''
        field.oninput = () => { if (keepValues) sessionStorage.setItem(field.id, field.value) }
      }
      addEventListener('hashchange', () => show(fromHash(), true))
      one('next1').onclick = () => go(2)
      one('next2').onclick = () => go(3)
      show(keep ? fromHash() : 1, false)
      if (sessionStorage.getItem('attempt')) {
        button.disabled = true
        fetch('/status').then(r=>r.json()).then(data=>{
          if (data.ok) message.textContent = 'Saved'
        })
      }
      const wipe = () => { ${variant === 'wiping'
        ? "for (const field of fields) { field.value = ''; sessionStorage.removeItem(field.id) }" : ''} }
      // One key per attempt. A resend after a lost response carries the same key.
      const attemptKey = () => {
        let key = ${variant === 'rekeyed' ? 'null' : "sessionStorage.getItem('key')"}
        if (!key) sessionStorage.setItem('key', key = Date.now().toString(36) + Math.random().toString(36).slice(2))
        return key
      }
      const send = async () => {
        button.disabled = true
        again.hidden = true
        sessionStorage.setItem('attempt','1')
        const key = attemptKey()
        message.textContent = 'Saving…'
        try {
          const response = await fetch('/save',{method:'POST'${variant === 'keyless' ? '' : ", headers:{'Idempotency-Key':key}"}})
          sessionStorage.removeItem('key')
          ${variant === 'coloronly'
            ? "if (response.ok) { message.textContent = ''; message.style.cssText = 'background:green;min-height:1rem' } else message.textContent = 'Rejected. Correct input.'"
            : variant === 'swap'
            ? "if (response.ok) { const fresh = document.createElement('p'); fresh.setAttribute('role','status'); fresh.id = 'status'; fresh.textContent = 'Saved'; message.replaceWith(fresh) } else message.textContent = 'Rejected. Correct input.'"
            : variant === 'demote'
            ? "message.removeAttribute('role'); message.textContent = response.ok ? 'Saved' : 'Rejected. Correct input.'"
            : "message.textContent = response.ok ? 'Saved' : 'Rejected. Correct input.'"}
          if (!response.ok) { sessionStorage.removeItem('attempt'); ${variant === 'stuck' ? '' : 'button.disabled = false; '}wipe() }
        } catch { message.textContent = 'Outcome unknown. Check status.'; again.hidden = false; wipe() }
      }
      button.onclick = send
      again.onclick = send
      ${variant === 'eager' ? "for (const field of fields) field.onkeydown = event => { if (event.key === 'Enter') send() }" : ''}
      ${variant === 'advancing' ? "fields.forEach((field, i) => { field.onkeydown = event => { if (event.key === 'Enter') { one('step').remove(); go(i + 2) } } })" : ''}
      const loadFailed = () => {
        recent.textContent = ${variant === 'hollow' ? "'No recent orders'" : "'Could not load recent orders.'"}
        ${variant === 'deadend' ? '' : 'reload.hidden = false'}
      }
      const load = async () => {
        let response
        ${variant === 'netblind' ? "response = await fetch('/recent')"
          : "try { response = await fetch('/recent') } catch { return loadFailed() }"}
        if (!response.ok) return loadFailed()
        const {items} = await response.json()
        reload.hidden = true
        recent.textContent = items.length ? items.length + ' recent orders' : 'No recent orders'
      }
      reload.onclick = load
      load()
      </script></html>`

export function fixture() {
  return createServer((req,res) => {
    if (req.method !== 'GET') return res.writeHead(405).end()
    const [, page, variant] = new URL(req.url,'http://localhost').pathname.split('/')
    if (page === 'recent' && variant === undefined)
      return res.writeHead(200, {'Content-Type':'application/json'}).end('{"items":["a","b"]}')
    if (page === 'wizard' ? variant && !variants.includes(variant) : !['', 'broken', 'outside'].includes(page) || variant)
      return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'})
    res.end(page === 'wizard' ? wizard(variant) : page === 'outside' ? outside : single(page === 'broken'))
  })
}

// Serves the fixture on loopback. The flow files in evals/ expect port 4179. Port 0 asks for a free one.
// This is the command: a port that is not a number or is taken ends it with one line and exit code 2.
export function listen(port = process.argv[2] ?? 4179) {
  const stop = message => {
    console.error(message)
    process.exit(2)
  }
  if (!/^\d+$/.test(String(port)) || Number(port) > 65535) stop('Port must be a number from 0 to 65535, got ' + port)
  const server = fixture().listen(Number(port),'127.0.0.1',() => console.log('Fixture ready on port ' + server.address().port))
  server.on('error', error => stop(error.code === 'EADDRINUSE'
    ? 'Port ' + port + ' is in use. Stop the other process or pass another port.' : 'The fixture did not start: ' + error.message))
  return server
}
if (isMain(import.meta.url)) listen()
