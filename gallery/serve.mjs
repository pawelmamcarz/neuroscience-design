// A plain file server for the built gallery: GET only, no backend. It stands in for GitHub Pages in tests and
// for a look at the site on this machine: node gallery/serve.mjs [port]
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMain } from '../scripts/main.mjs'

const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8'}

export function serve(root) {
  const base = resolve(root)
  return createServer(async (req, res) => {
    try {
      if (req.method !== 'GET') return res.writeHead(405).end()
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      let file = resolve(join(base, path))
      if (file !== base && !file.startsWith(base + sep)) return res.writeHead(403).end()
      if ((await stat(file)).isDirectory()) {
        // The same redirect a static host sends, so relative links resolve against the directory.
        if (!path.endsWith('/')) return res.writeHead(301, {Location: path + '/'}).end()
        file = join(file, 'index.html')
      }
      const body = await readFile(file)
      res.writeHead(200, {'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store'}).end(body)
    } catch { res.writeHead(404).end() }
  })
}

if (isMain(import.meta.url)) {
  const root = fileURLToPath(new URL('./dist/', import.meta.url))
  const server = serve(root).listen(Number(process.argv[2] ?? 4180), '127.0.0.1',
    () => console.log('Gallery on http://127.0.0.1:' + server.address().port + '/'))
}
