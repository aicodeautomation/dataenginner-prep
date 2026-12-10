// Serves dist/ like the Vercel deploy does: gzip, long cache on hashed assets,
// and every unknown path falls back to index.html.
//
//   node audit/serve.mjs [port]
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'

const port = Number(process.argv[2] ?? 4173)
const root = join(import.meta.dirname, '..', 'dist')
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
  '.data': 'application/octet-stream',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
}
const COMPRESS = new Set(['.html', '.js', '.css', '.svg', '.json', '.wasm', '.data'])
const cache = new Map()

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://x')
  let file = normalize(join(root, decodeURIComponent(url.pathname)))
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html')
  const ext = extname(file)
  const gzip = COMPRESS.has(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '')
  const key = `${file}:${gzip}:${statSync(file).mtimeMs}`
  if (!cache.has(key)) {
    const body = readFileSync(file)
    cache.set(key, gzip ? gzipSync(body, { level: 9 }) : body)
  }
  res.writeHead(200, {
    'content-type': TYPES[ext] ?? 'application/octet-stream',
    'cache-control': file.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    ...(gzip ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}),
  })
  res.end(cache.get(key))
}).listen(port, () => console.log(`serving dist on http://localhost:${port}`))
