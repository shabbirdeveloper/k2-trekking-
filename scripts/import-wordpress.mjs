import { createHash } from 'node:crypto'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { load } from 'cheerio'
import sanitizeHtml from 'sanitize-html'
import sharp from 'sharp'
import { cacheDir, excluded, filename, pool, retrieve, source } from './capture-wordpress.mjs'

const manifest = JSON.parse(await readFile(join(cacheDir, 'manifest.json'), 'utf8'))
const sourcePaths = new Set(manifest.paths.filter(path => !manifest.missing.some(row => row.path === path)))
const imageJobs = new Map()
const external = [
  'gov.pk', 'mofa.gov.pk', 'explorepakistan.gov.pk', 'pakistanvisaonarrival.com',
  'alpineclub.org.pk', 'ifmga.net', 'americanalpineclub.org',
  'wikipedia.org', 'britannica.com', 'summitpost.org', 'maps.google.com', 'google.com',
  'web.facebook.com', 'facebook.com', 'instagram.com', 'youtube.com', 'whatsapp.com', 'wa.me',
  'tripadvisor.com', 'wego.com', 'rego.services', 'openstreetmap.org',
]
const text = value => String(value ?? '').replace(/&nbsp;?/gi, ' ').replace(/\s+/g, ' ').trim()
const metadata = ($, key) => $(`meta[property="${key}"],meta[name="${key}"]`).first().attr('content') || ''
const urlOf = value => { try { return new URL(value, source) } catch { return undefined } }
const htmlFor = async path => load(await readFile(join(cacheDir, filename(path)), 'utf8'))

function asset(value) {
  const url = value && urlOf(value)
  if (!url || url.origin !== source || !/^\/wp-content\/uploads\/[\w%./()+-]+\.(jpe?g|png|gif|webp|avif)$/i.test(url.pathname)) return ''
  if (!imageJobs.has(url.pathname)) {
    const name = basename(url.pathname).replace(/\.[^.]+$/, '').replace(/[^a-z0-9-]+/gi, '-').slice(0, 70).toLowerCase()
    const id = createHash('sha256').update(url.pathname).digest('hex').slice(0, 10)
    imageJobs.set(url.pathname, { url: url.origin + url.pathname, local: `/media/${name}-${id}.webp` })
  }
  return imageJobs.get(url.pathname).local
}

function imageSet($, nodes) {
  const result = new Map()
  for (const node of nodes.toArray()) {
    const item = $(node)
    const src = asset(item.attr('data-src') || item.attr('data-lazy-src') || item.attr('src'))
    if (src && !result.has(src)) result.set(src, { src, alt: text(item.attr('alt')) })
  }
  return [...result.values()]
}

function linkTarget(value) {
  if (!value || value === '#') return ''
  if (value.startsWith('#')) return /^#[\p{L}\p{N}_.:%-]+$/u.test(value) ? value : ''
  if (/^mailto:info@k2trekkingandexpedition\.com$/i.test(value)) return value
  if (/^tel:\s*\+?[0-9\s-]+$/i.test(value)) return value.replace(/\s/g, '')
  const url = urlOf(value)
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) return ''
  if (url.origin === source) {
    const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'
    if (sourcePaths.has(path)) return path + url.hash
    return asset(url.href)
  }
  return external.some(domain => url.hostname === domain || url.hostname.endsWith('.' + domain)) ? url.href : ''
}

function clean(markup) {
  const $ = load(markup ?? '', null, false)
  $('script,style,link,iframe,object,embed,svg,video,source,noscript,form,input,button,[hidden],#rank-math-toc,.elementor-post-comments').remove()
  $('img').each((_, el) => {
    const image = $(el)
    const src = asset(image.attr('data-src') || image.attr('data-lazy-src') || image.attr('src'))
    if (!src) image.remove()
    else image.attr({ src, loading: 'lazy', decoding: 'async' })
  })
  $('a').each((_, el) => {
    const link = $(el)
    const href = linkTarget(link.attr('href'))
    if (href) link.attr('href', href)
    else link.replaceWith(link.contents())
  })
  return sanitizeHtml($.html(), {
    allowedTags: ['a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'dd', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'li', 'ol', 'p', 'small', 'span', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'time', 'tr', 'u', 'ul'],
    allowedAttributes: {
      a: ['href'], abbr: ['title'], img: ['src', 'alt', 'loading', 'decoding', 'width', 'height'],
      h2: ['id'], h3: ['id'], h4: ['id'], ol: ['start'], td: ['colspan', 'rowspan'], th: ['scope', 'colspan', 'rowspan'], time: ['datetime'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
  })
}

function titleOf($) {
  const title = $('h1.alt-gallery').first().clone()
  title.children('span.text-center').remove()
  return text(title.text())
}

const archive = await htmlFor('/tour/')
const archiveCards = new Map()
archive('.single_place').each((_, el) => {
  const card = archive(el)
  const path = urlOf(card.find('.place_info h3').parent('a').attr('href'))?.pathname
  if (!path?.startsWith('/tour/')) return
  archiveCards.set(path, {
    title: text(card.find('.place_info h3').first().text()),
    price: text(card.find('.prise').first().text()),
    image: imageSet(archive, card.find('.thumb img'))[0]?.src || '',
  })
})

const featuredAliases = {
  '/tour/k2-base-camp-trek/': 'K2 Base Camp Trek',
  '/tour/k2-base-camp-trek-and-gondogoro-la-trek/': 'K2 Base Camp and Gondogoro La Trek',
}

function tour($, path) {
  const card = archiveCards.get(path)
  const gallery = imageSet($, $('img').filter((_, el) => !$(el).closest('header, footer, nav, noscript, #reviews, .single_place').length)).slice(0, 18)
  const tripImage = asset(metadata($, 'og:image')) || card?.image || gallery[0]?.src || ''
  const cover = gallery.find(image => image.src !== tripImage && !image.src.includes('cropped-k2-trekking'))?.src || tripImage
  const actualTitle = titleOf($)
  const shortTitle = featuredAliases[path] || card?.title || actualTitle.replace(/\s[-–]\s+(?=\d+\s*(?:to|days?)\b).*$/i, '')
  const duration = text($('h1.alt-gallery').first().children('span').not('.text-center').first().text())
  const departures = $('#departure tbody tr').map((_, row) => {
    const cells = $(row).find('td').map((__, cell) => text($(cell).text())).get()
    return cells.length >= 4 ? { start: cells[0], end: cells[1], price: cells[2], availability: cells[3] } : null
  }).get()
  const itinerary = $('.timeline__group').map((_, el) => {
    const row = $(el)
    return {
      title: text(row.find('h3').first().text()),
      altitude: text(row.find('.time__month').eq(0).text()),
      location: text(row.find('.time__month').eq(1).text()),
      html: clean(row.find('.card__content').html()),
    }
  }).get().filter(day => day.title)
  const faq = $('#tour_faqs [itemprop="mainEntity"]').map((_, el) => {
    const row = $(el)
    return { question: text(row.find('[itemprop="name"]').first().text()), answer: clean(row.find('[itemprop="text"]').first().html()) }
  }).get()
  const price = card?.price || departures[0]?.price || ''
  const category = /(?:expedition|peak-expedition)/i.test(path) || /gasherbrum/i.test(path)
    ? 'Expeditions' : /hunza-valley|naran-kaghan|skardu-trek/.test(path) ? 'Tours' : 'Treks'
  return {
    path, title: shortTitle || metadata($, 'og:title'), seoTitle: text($('title').text()), description: metadata($, 'description'),
    modified: metadata($, 'og:updated_time'), image: tripImage, cover, category, price, duration,
    gallery: gallery.filter(image => !image.src.includes('cropped-k2-trekking')),
    overview: clean($('#overview .card-title').first().html() || $('#overview').first().html()),
    highlights: clean($('#highlight').first().html()),
    included: clean($('#inclusion').first().html()),
    excluded: clean($('#exclusion').first().html()),
    departures, itinerary, faq,
  }
}

function article($, path) {
  const body = $('.elementor-widget-theme-post-content').first()
  const selected = body.length ? body : $('.entry-content,.post-content,article .entry').first()
  const toc = selected.find('h2[id]').map((_, heading) => ({
    id: $(heading).attr('id'), title: text($(heading).text()),
  })).get().filter(item => item.title !== 'Table of Contents')
  const content = clean(selected.html())
  const summary = text(load(content, null, false)('p').first().text())
  return {
    path, title: text($('h1').not('.gallery-title').first().text()) || metadata($, 'og:title'),
    seoTitle: text($('title').text()), description: metadata($, 'description') || (summary.length > 155 ? summary.slice(0, 153).replace(/\s+\S*$/, '') + '…' : summary),
    date: metadata($, 'article:published_time'), modified: metadata($, 'article:modified_time') || metadata($, 'og:updated_time'),
    image: asset(metadata($, 'og:image')) || imageSet($, selected.find('img'))[0]?.src || '',
    content, toc,
  }
}

const home = await htmlFor('/')
const tours = []
const guides = []
const empty = []
for (const path of sourcePaths) {
  if (path.startsWith('/tour/') && path !== '/tour/') {
    const row = tour(await htmlFor(path), path)
    if (!row.title || !row.overview) empty.push(path)
    else tours.push(row)
  }
  if (path.startsWith('/tours/') && path !== '/tours/') {
    const row = article(await htmlFor(path), path)
    if (row.content.length < 100 || !row.title) empty.push(path)
    else guides.push(row)
  }
}

guides.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
const homeowner = home('.elementor-element-6036f36')
const group = imageSet(home, homeowner.find('img'))
const gallerySource = await htmlFor('/gallery/')
const gallery = imageSet(gallerySource, gallerySource('.gallery img, .wp-block-gallery img, .entry-content img'))
const labels = [
  ['batto.jpg', 'Baltistan Association of Adventure Tour Operators'],
  ['alpine.jpg', 'Alpine Club of Pakistan'],
  ['dot.jpg', 'Department of Tourist Services'],
  ['pato.jpg', 'Pakistan Association of Tour Operators'],
]
const partners = labels.map(([name, label]) => ({
  label, src: asset(home(`img[data-src$="/${name}"]`).first().attr('data-src')) || asset(source + '/wp-content/uploads/2026/05/' + name),
}))
partners.push({ label: 'Securities and Exchange Commission of Pakistan', src: '/media/secp.webp' })
partners.push({ label: 'REGO', src: asset(source + '/wp-content/uploads/2026/09/rego-logo-300x300.png'), href: 'https://rego.services/' })
const homeFaq = home('#k2-trip-planning-faq > div').map((_, el) => {
  const row = home(el)
  const question = text(row.find('h3').first().text())
  const answer = clean(row.find('p').map((__, p) => home.html(p)).get().join(''))
  return question && answer ? { question, answer } : null
}).get()
const aboutPage = await htmlFor('/about-us/')
const aboutWrapper = aboutPage('.about-us-wrapper').first().clone()
aboutWrapper.find('h2').first().remove()
const logo = asset(home('img[alt="K2 Trekking And Expedition"]').first().attr('data-src') ||
  home('img[alt="K2 Trekking And Expedition"]').first().attr('src'))
const founderLabels = new Set([
  'K2 Trekking & Expedition — Pakistan', 'Summit Achievement', 'Khosar Gang Peak — 6,400m',
  'Popular Expeditions & Treks', '10+', 'Years Experience', '2×', '6,400m Summit', '100+', "Int'l Trekkers",
])
const founderParagraphs = homeowner.find('.elementor-element-cf32aaa').first().children('div').first().find('p')
  .filter((_, p) => !founderLabels.has(text(home(p).text())))
const homepage = {
  seoTitle: text(home('title').text()), description: metadata(home, 'description'),
  founders: clean(founderParagraphs.map((_, p) => home.html(p)).get().join('')),
  founderGallery: group,
  faq: homeFaq,
  featured: ['/tour/k2-base-camp-trek/', '/tour/trango-towers-expedition/', '/tour/hunza-valley/'],
  featuredMore: [...archiveCards.keys()].slice(0, 12),
}
const archivePaths = [...sourcePaths].filter(path => /^\/(tour-type|category)\//.test(path))
const about = clean(aboutWrapper.html())
const mediaDir = join('public', 'media')
await mkdir(mediaDir, { recursive: true })
await mkdir('content', { recursive: true })
const failedImages = []
await pool([...imageJobs.values()], 8, async ({ url, local }) => {
  const target = join(mediaDir, basename(local))
  if (await stat(target).then(file => file.size > 0, () => false)) return
  try {
    const response = await retrieve(url, { redirect: 'error' })
    if (!response.headers.get('content-type')?.startsWith('image/')) throw new Error('unexpected content type')
    if (Number(response.headers.get('content-length')) > 25_000_000) throw new Error('image exceeds import limit')
    const bytes = Buffer.from(await response.arrayBuffer())
    await sharp(bytes, { limitInputPixels: 45_000_000 }).rotate()
      .resize({ width: 1500, height: 1300, withoutEnlargement: true, fit: 'inside' })
      .webp({ quality: 81 }).toFile(target)
  } catch (error) {
    failedImages.push({ url, local, reason: error.message })
  }
})

const data = { logo, homepage, tours, guides, partners, gallery: gallery.length ? gallery : group, about, archivePaths }
const missingAssets = new Set(failedImages.map(row => row.local))
function removeUnavailable(value) {
  if (typeof value === 'string') {
    if (missingAssets.has(value)) return ''
    if (!value.includes('/media/') || !value.includes('<')) return value
    return value.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi, (tag, path) => missingAssets.has(path) ? '' : tag)
  }
  if (Array.isArray(value)) return value.map(removeUnavailable).filter(row => !row || typeof row !== 'object' || !('src' in row) || row.src)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, removeUnavailable(child)]))
  return value
}

await writeFile('content/site.json', JSON.stringify(removeUnavailable(data), null, 2) + '\n')
const report = { tours: tours.length, guides: guides.length, archivePaths, excluded, empty, missing: manifest.missing, media: imageJobs.size - failedImages.length, failedImages }
await writeFile('content/import-report.json', JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify({ ...report, failedImages: failedImages.length }))
