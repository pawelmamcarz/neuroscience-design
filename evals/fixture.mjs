import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'

const single = broken => `<!doctype html><html lang="en">
      <meta name="viewport" content="width=device-width, initial-scale=1"><title>Save test</title>
      <main><h1>Draft</h1><button id="save">Save</button>
      <p role="status" id="status">Ready</p></main>
      <script>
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
          const response = await fetch('/save',{method:'POST'})
          message.textContent = response.ok ? 'Saved' : 'Rejected. Correct input.'
          if (!response.ok) { sessionStorage.removeItem('attempt'); button.disabled = false }
        } catch { message.textContent = 'Outcome unknown. Check status.' }
      }
      </script></html>`

// Synthetic three-step order. Variants break one behavior each:
// forgetful keeps step and values in memory only, valueless keeps the step but drops values on reload,
// puts a banner over the page on narrow screens,
// small crowds two undersized targets, coloronly reports success by color without text.
const variants = ['forgetful', 'valueless', 'covered', 'small', 'coloronly']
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
        ${variant === 'small' ? '<button id="help" type="button" aria-label="Help">?</button>' : ''}</section>
      <p role="status" id="status">Ready</p>
      ${variant === 'covered' ? '<p id="banner">Synthetic notice</p>' : ''}</main>
      <script>
      const keep = ${variant !== 'forgetful'}
      const keepValues = ${!['forgetful', 'valueless'].includes(variant)}
      const one = id => document.querySelector('#' + id)
      const button = one('save'), message = one('status')
      const fields = ['name','qty'].map(one)
      const show = (n, focus) => {
        for (const i of [1,2,3]) one('s' + i).hidden = i !== n
        one('step').textContent = 'Step ' + n + ' of 3'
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
      button.onclick = async () => {
        button.disabled = true
        sessionStorage.setItem('attempt','1')
        message.textContent = 'Saving…'
        try {
          const response = await fetch('/save',{method:'POST'})
          ${variant === 'coloronly'
            ? "if (response.ok) { message.textContent = ''; message.style.cssText = 'background:green;min-height:1rem' } else message.textContent = 'Rejected. Correct input.'"
            : "message.textContent = response.ok ? 'Saved' : 'Rejected. Correct input.'"}
          if (!response.ok) { sessionStorage.removeItem('attempt'); button.disabled = false }
        } catch { message.textContent = 'Outcome unknown. Check status.' }
      }
      </script></html>`

export function fixture() {
  return createServer((req,res) => {
    if (req.method !== 'GET') return res.writeHead(405).end()
    const [, page, variant] = new URL(req.url,'http://localhost').pathname.split('/')
    if (page === 'wizard' ? variant && !variants.includes(variant) : !['', 'broken'].includes(page) || variant)
      return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'})
    res.end(page === 'wizard' ? wizard(variant) : single(page === 'broken'))
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  fixture().listen(4179,'127.0.0.1',() => console.log('Fixture ready on port 4179'))
