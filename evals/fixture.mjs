import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'

export function fixture() {
  return createServer((req,res) => {
    if (req.method !== 'GET') return res.writeHead(405).end()
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'})
    res.end(`<!doctype html><html lang="en"><title>Save test</title>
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
        ${req.url === '/broken' ? '' : 'button.disabled = true'}
        sessionStorage.setItem('attempt','1')
        message.textContent = 'Saving…'
        try {
          const response = await fetch('/save',{method:'POST'})
          message.textContent = response.ok ? 'Saved' : 'Rejected. Correct input.'
          if (!response.ok) { sessionStorage.removeItem('attempt'); button.disabled = false }
        } catch { message.textContent = 'Outcome unknown. Check status.' }
      }
      </script></html>`)
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  fixture().listen(4179,'127.0.0.1',() => console.log('Fixture ready on port 4179'))
