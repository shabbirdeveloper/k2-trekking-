import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { publishedGuides } from './supabase-blog.mjs'
import nangmaValley from '../content/nangma-valley.mjs'
import sharp from 'sharp'
import { responsiveImages, socialCard } from './responsive-images.mjs'
import { enquiryBanner } from './enquiry-banner.mjs'

const project = fileURLToPath(new URL('../', import.meta.url))
const media = path.join(project, 'public', 'media')
const social = path.join(project, 'public', 'social')
const content = path.join(project, 'content')
const site = JSON.parse(await readFile(path.join(content, 'site.json'), 'utf8'))
for (const file of ['.env.local', '.env']) {
  try { process.loadEnvFile(path.join(project, file)) } catch (error) { if (error.code !== 'ENOENT') throw error }
}
const localPosts = [nangmaValley]
const reservedPaths = [...site.guides, ...localPosts].map(guide => guide.path)
const posts = [...await publishedGuides(process.env, reservedPaths), ...localPosts]
await writeFile(path.join(content, 'generated-blog-posts.json'), JSON.stringify(posts, null, 2) + '\n')
const schedule = JSON.parse(await readFile(path.join(content, 'confirmed-departures.json'),'utf8'))
const remote = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
if (remote && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
  const url = new URL('/rest/v1/k2_departures', remote)
  url.searchParams.set('select','path,start:start_date,end:end_date,usd,seats,verifiedOn:verified_on,validThrough:valid_through')
  const response = await fetch(url, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    redirect: 'error', signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error('Departure sync failed. Apply the admin migration and check the public policy.')
  for (const row of await response.json()) {
    if (!site.tours.some(t => t.path === row.path)) throw new Error('Unknown departure tour ' + row.path)
    const index = schedule.findIndex(d => d.path === row.path && d.start === row.start)
    if (index >= 0) schedule[index] = row
    else schedule.push(row)
  }
}
await writeFile(path.join(content,'generated-departures.json'),JSON.stringify(schedule)+'\n')
const images = (await readdir(media)).filter(file => file.endsWith('.webp')).sort()
const sizes = Object.fromEntries(await Promise.all(images.map(async file => {
  const { width, height } = await sharp(path.join(media, file)).metadata()
  return [`/media/${file}`, [width, height]]
})))

const shareCovers = new Set([
  '/media/karakoram-hero.webp',
  ...[...site.tours, ...site.guides, ...posts].map(({ image }) => image).filter(Boolean),
])

await mkdir(social, { recursive: true })
await enquiryBanner(project, site.logo)
const peaks = JSON.parse(await readFile(path.join(content, 'mountains.json'), 'utf8'))
await responsiveImages(project, sizes, peaks)
const directoryCover = peaks.find(p => p.slug === 'k2' && p.status === 'published')?.extra[0]
if (!directoryCover) throw new Error('Missing K2 directory cover')
for (const { photo, status } of [...peaks, { status: 'published', photo: directoryCover }]) {
  if (status !== 'published') continue
  const original = path.join(project, 'public', 'mountains', photo.asset + '-' + photo.widths.at(-1) + '.webp')
  await socialCard(sharp(original), path.join(social, photo.asset + '.jpg'))
}
for (const image of shareCovers) {
  if (!sizes[image]) throw new Error(`Missing share image: ${image}`)
  const filename = path.posix.basename(image)
  await socialCard(sharp(path.join(media, filename)), path.join(social, filename.replace(/\.webp$/, '.jpg')))
}

await writeFile(path.join(content, 'generated-image-sizes.json'), `${JSON.stringify(sizes, null, 2)}\n`)
