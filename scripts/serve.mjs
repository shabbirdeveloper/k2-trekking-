import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, join, relative, resolve, sep } from 'node:path'

const directory = resolve('out')
const port = Number(process.env.PORT || process.argv[2] || 4174)
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.map': 'application/json', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.kml': 'application/vnd.google-earth.kml+xml',
}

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
    file = resolve(directory, '.' + path)
    const relativePath = relative(directory, file)
    if (relativePath === '..' || relativePath.startsWith('..' + sep)) throw new Error('outside build')
  } catch {
    response.writeHead(400).end()
    return
  }

  let details = await stat(file).catch(() => null)
  if (details?.isDirectory()) {
    file = join(file, 'index.html')
    details = await stat(file).catch(() => null)
  }
  const code = details?.isFile() ? 200 : 404
  if (code === 404) {
    file = join(directory, '404.html')
    details = await stat(file).catch(() => null)
  }
  response.writeHead(code, {
    'content-type': mime[extname(file)] || 'application/octet-stream',
    'x-content-type-options': 'nosniff',
    ...(details ? { 'content-length': details.size } : {}),
  })
  if (request.method === 'HEAD' || !details) response.end()
  else createReadStream(file).on('error', () => response.destroy()).pipe(response)
}).listen(port, '127.0.0.1', () => console.log(`K2 Trekking preview at http://127.0.0.1:${port}/`))
