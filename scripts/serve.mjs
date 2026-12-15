import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, join, relative, resolve, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { createGzip } from 'node:zlib'

const directory = resolve('out')
const port = Number(process.env.PORT || process.argv[2] || 4174)
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.map': 'application/json', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.kml': 'application/vnd.google-earth.kml+xml',
}
const compressible = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt'])

if (!await stat(join(directory, 'index.html')).then(file => file.isFile(), () => false)) {
  throw new Error('Run npm run build before starting the preview.')
}

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  let file
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    if (path === '/category/tours' || path === '/category/tours/') {
      response.writeHead(301, { Location: '/blogs/' }).end()
      return
    }
    file = resolve(directory, '.' + path)
    const relativePath = relative(directory, file)
    if (relativePath === '..' || relativePath.startsWith('..' + sep)) throw new Error('outside build')
  } catch {
    response.writeHead(400).end()
    return
  }

  let details = await stat(file).catch(() => null)
  // Windows exports can nest the catch-all page payload instead of using the flat prefetch URL.
  if (!details && file.endsWith(sep + '__next.$c$segments.__PAGE__.txt')) {
    file = file.replace(/\.__PAGE__\.txt$/, sep + '__PAGE__.txt')
    details = await stat(file).catch(() => null)
  }
  if (details?.isDirectory()) {
    file = join(file, 'index.html')
    details = await stat(file).catch(() => null)
  }
  const code = details?.isFile() ? 200 : 404
  if (code === 404) {
    file = join(directory, '404.html')
    details = await stat(file).catch(() => null)
  }
  const extension = extname(file)
  const acceptsGzip = request.headers['accept-encoding']?.split(',').some(value => {
    const [encoding, quality] = value.trim().split(/\s*;\s*/)
    return encoding.toLowerCase() === 'gzip' && (!quality || Number(quality.split('=')[1]) > 0)
  })
  const gzip = compressible.has(extension) && acceptsGzip && details?.size > 1024
  const fingerprinted = relative(directory, file).startsWith(`_next${sep}static${sep}`)
  response.writeHead(code, {
    'content-type': mime[extension] || 'application/octet-stream',
    'x-content-type-options': 'nosniff',
    'cache-control': fingerprinted ? 'public, max-age=31536000, immutable' : 'no-cache',
    ...(compressible.has(extension) ? { vary: 'Accept-Encoding' } : {}),
    ...(gzip ? { 'content-encoding': 'gzip' } : details ? { 'content-length': details.size } : {}),
  })
  if (request.method === 'HEAD' || !details) response.end()
  else {
    const source = createReadStream(file)
    const transfer = gzip ? pipeline(source, createGzip(), response) : pipeline(source, response)
    await transfer.catch(() => response.destroy())
  }
}).listen(port, '127.0.0.1', () => console.log(`K2 Trekking preview at http://127.0.0.1:${port}/`))
