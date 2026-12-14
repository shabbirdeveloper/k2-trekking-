import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const project = fileURLToPath(new URL('../', import.meta.url))
const media = path.join(project, 'public', 'media')
const social = path.join(project, 'public', 'social')
const content = path.join(project, 'content')
const site = JSON.parse(await readFile(path.join(content, 'site.json'), 'utf8'))
const images = (await readdir(media)).filter(file => file.endsWith('.webp')).sort()
const sizes = Object.fromEntries(await Promise.all(images.map(async file => {
  const { width, height } = await sharp(path.join(media, file)).metadata()
  return [`/media/${file}`, [width, height]]
})))

const shareCovers = new Set([
  '/media/karakoram-hero.webp',
  ...[...site.tours, ...site.guides].map(({ image }) => image).filter(Boolean),
])

await mkdir(social, { recursive: true })
for (const image of shareCovers) {
  if (!sizes[image]) throw new Error(`Missing share image: ${image}`)
  const filename = path.posix.basename(image)
  await sharp(path.join(media, filename))
    .resize(1200, 630, { fit: 'contain', background: '#0b1c27' })
    .jpeg({ quality: 83, mozjpeg: true })
    .toFile(path.join(social, filename.replace(/\.webp$/, '.jpg')))
}

await writeFile(path.join(content, 'generated-image-sizes.json'), `${JSON.stringify(sizes, null, 2)}\n`)
