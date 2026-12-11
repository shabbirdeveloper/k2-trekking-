import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const source = 'https://k2trekkingandexpedition.com'
export const cacheDir = join(tmpdir(), 'k2-migration-source')
export const filename = path => (path.replace(/^\/|\/$/g, '').replaceAll('/', '__') || 'home') + '.html'
export const excluded = [
  '/uncategorized/thmyl-fwry-1xbet-fy-lmrt-dlyl-ltsjyl-lthqq-wlaarwd/',
  '/uncategorized/planets-and-their-different-worlds/',
  '/uncategorized/test-post-b1a498b8-4d1b-4a62-934f-ae6cc8480a15-875837b801f34bdf/',
  '/uncategorized/hello-world/',
  '/category/uncategorized/',
]

export async function retrieve(url, options = {}) {
  let last
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(14_000) })
      if (response.ok) return response
      if (response.status === 404 || response.status === 410) throw new Error(String(response.status))
      last = new Error(String(response.status))
    } catch (error) {
      if (['404', '410'].includes(error.message)) throw error
      last = error
    }
  }
  throw last
}

export async function pool(items, limit, processItem) {
  let cursor = 0
  await Promise.all(Array.from({ length: limit }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++]
      await processItem(item)
    }
  }))
}

const locs = xml => Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/gi), m => m[1])

async function capture() {
  const refresh = process.argv.includes('--refresh')
  await mkdir(cacheDir, { recursive: true })
  const children = ['page', 'tours', 'post', 'category']
  const paths = new Set(['/'])
  await pool(children, 3, async child => {
    const url = new URL(`/${child}-sitemap.xml`, source)
    const response = await retrieve(url)
    for (const location of locs(await response.text())) {
      const candidate = new URL(location)
      if (candidate.origin === source && !excluded.includes(candidate.pathname)) paths.add(candidate.pathname)
    }
  })

  const cachedHome = await readFile(join(cacheDir, 'home.html'), 'utf8').catch(() => '')
  const home = !refresh && cachedHome ? cachedHome : await (await retrieve(source, { redirect: 'error' })).text()
  await writeFile(join(cacheDir, 'home.html'), home)
  for (const [path] of home.matchAll(/\/tour-type\/[a-z0-9-]+\//gi)) paths.add(path)

  const missing = []
  await pool([...paths], 4, async path => {
    const file = join(cacheDir, filename(path))
    if (path === '/') return
    if (!refresh && await readFile(file, 'utf8').then(existing => existing.length > 2000, () => false)) return
    try {
      const response = await retrieve(new URL(path, source), { redirect: 'error' })
      if (new URL(response.url).origin !== source) throw new Error('off-site redirect')
      const html = await response.text()
      if (!/<\/html>/i.test(html) || html.length < 2000) throw new Error('invalid HTML response')
      await writeFile(file, html)
      console.log(path)
    } catch (error) {
      missing.push({ path, reason: error.message })
    }
  })
  await writeFile(join(cacheDir, 'manifest.json'), JSON.stringify({ paths: [...paths].sort(), missing }, null, 2))
  console.log(JSON.stringify({ total: paths.size, missing }))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await capture()
