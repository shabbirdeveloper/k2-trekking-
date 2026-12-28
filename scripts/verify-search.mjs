import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { load } from 'cheerio'
import sharp from 'sharp'

const domain = 'k2trekkingandexpedition.com'
const origin = `https://www.${domain}`
const output = path.resolve('out')
const read = file => readFile(path.join(output, file), 'utf8')
const normalize = text => text.replace(/\s+/g, ' ').trim()
const routes = new Map()
const failures = []

function verify(condition, message) {
  if (!condition) failures.push(message)
}

async function collectPages(directory = '') {
  for (const entry of await readdir(path.join(output, directory), { withFileTypes: true })) {
    if (entry.isDirectory() && !entry.name.startsWith('_') && entry.name !== '404') {
      await collectPages(path.posix.join(directory, entry.name))
    } else if (entry.name === 'index.html') {
      const route = directory ? `/${directory}/` : '/'
      routes.set(route, load(await read(path.posix.join(directory, entry.name))))
    }
  }
}

await collectPages()
assert(routes.has('/'), 'Build the site before running the search audit.')

const baseCampTour = '/tour/k2-base-camp-trek/'
const baseCampGuide = '/tours/k2-base-camp-trek-cost/'
const baseCampPrice = 'US$2,200'
const baseCampRate = `${baseCampPrice} per person`
const source = JSON.parse(await readFile('content/site.json', 'utf8'))
const confirmed = new Map(source.tours.filter(tour => tour.confirmedPerPerson || tour.confirmedSeasonalRates).map(tour => [tour.path, tour]))
const hunza = '/tour/hunza-valley/'
verify(confirmed.get(hunza)?.confirmedSeasonalRates && confirmed.get(hunza).price === 'US$1,150–1,300', 'Hunza seasonal range')
const deployment = JSON.parse(await readFile('vercel.json', 'utf8'))
for (const [legacy, destination] of [['/category/tours', '/blogs/'], ['/destination/giligit-baltistan', '/tour/']]) {
  verify(routes.has(destination), `Missing destination for ${legacy}`)
  for (const source of [legacy, legacy + '/']) {
    verify(deployment.redirects.some(r => r.source === source && r.destination === destination && r.statusCode === 301),
      `${source} Vercel redirect`)
  }
}
const home = routes.get('/')
const card = home(`.tour-card:has(a[href="${baseCampTour}"]) .price`).first()
verify(card.text().replace(/\s/g, '') === baseCampPrice, 'K2 Base Camp homepage price')
const tourPage = routes.get(baseCampTour)
const costPage = routes.get(baseCampGuide)
const budget = costPage('#budget-calculator')
verify(budget.find('dd').toArray().map(el => costPage(el).text()).join('|') ===
  [baseCampPrice, 'US$660', 'US$1,540'].join('|'), 'K2 calculator price, advance and balance before JavaScript')
verify(budget.find('a[href="' + baseCampTour + '#tour-enquiry"]').length === 1 &&
  tourPage('#overvieww a[href="' + baseCampGuide + '#budget-calculator"]').length === 1,
  'K2 budget and trip enquiry links')
const priceCells = tourPage('#departure tbody td[data-label="Price (USD)"]')
verify(priceCells.length > 0 && priceCells.toArray().every(el => normalize(tourPage(el).text()) === baseCampPrice),
  'K2 Base Camp departure prices must match the homepage')

const sitemap = load(await read('sitemap.xml'), { xml: true })
const sitemapIndex = load(await read('sitemap_index.xml'), { xml: true })
const localSitemap = load(await read('local-sitemap.xml'), { xml: true })
const robots = await read('robots.txt')
const llms = await read('llms.txt')
const staging = !robots.includes('Sitemap:') && /Disallow:\s*\/$/m.test(robots)
const sitemapURLs = sitemap('url > loc').map((_, el) => sitemap(el).text()).get()
const indexedRoutes = new Set(sitemapURLs.map(url => new URL(url).pathname))
const titles = new Set()
const descriptions = new Set()
const socialImages = new Set()
const pageImages = new Set()
const sourceWidths = new Map()
const graphCounts = new Map()
const expectedFaqRoutes = new Set(['/', '/tours/k2-base-camp-trek-blog/', '/tours/pakistan-trekking-permit/', '/tours/trango-towers-tour/', '/tours/k2-base-camp-trek-cost/', '/tours/is-pakistan-safe-for-tourists/'])
const linksByRoute = new Map()
const filesLinked = new Set()
const anchorsByRoute = new Map([...routes].map(([route, $]) => [route, new Set($('[id]').toArray().map(el => $(el).attr('id')))]))
let internalLinkCount = 0

function verifySchema(route, $) {
  const visible = normalize($('main').text())
  const faqs = []
  const data = new Map()

  for (const script of $('script[type="application/ld+json"]').toArray()) {
    const entry = JSON.parse($(script).html())
    verify(entry['@context'] === 'https://schema.org', `${route} schema context`)
    verify(!JSON.stringify(entry).includes(`//${domain}/`), `${route} non-canonical host in structured data`)
    data.set(entry['@type'], entry)
    graphCounts.set(entry['@type'], (graphCounts.get(entry['@type']) ?? 0) + 1)
    if (entry['@type'] === 'FAQPage') faqs.push(...entry.mainEntity)
  }

  const agency = data.get('TravelAgency')
  verify(agency?.name && agency.telephone && agency.address?.streetAddress && agency.geo?.latitude, `${route} local business data`)
  verify($('footer').text().includes(agency?.name ?? 'invalid') && $('footer address, footer a').text().includes(agency?.address?.streetAddress ?? 'invalid') && $('footer a[href^="tel:"]').attr('href') === `tel:${agency?.telephone}`, `${route} visible business data`)

  if (route === '/') {
    const web = data.get('WebSite')
    verify(web?.url === `${origin}/` && web.publisher?.['@id'] === agency?.['@id'], 'WebSite publisher')
    verify(agency?.founder?.name === 'Ali Abbas' && agency?.contactPoint?.telephone === agency?.telephone, 'Founder and office contact')
    verify(agency?.sameAs?.length >= 2 && agency.sameAs.every(url => $('footer a').toArray().some(a => $(a).attr('href') === url)), 'Visible social profiles')
    verify(faqs.some(faq => faq.acceptedAnswer.text.includes(baseCampRate)) && llms.includes(baseCampRate), 'K2 rate in answers and llms.txt')
  } else {
    const crumbList = data.get('BreadcrumbList')?.itemListElement ?? []
    const crumbNav = $('[aria-label="Breadcrumb"]')
    verify(crumbList.length >= 2 && crumbList.at(-1)?.item === origin + route, `${route} breadcrumb list`)
    verify(normalize(crumbNav.find('[aria-current="page"]').text()) === normalize($('h1').text()), `${route} visible breadcrumb`)
  }

  const isTour = route !== '/tour/' && route.startsWith('/tour/')
  if (route === '/about-us/' || route === '/contact-us/') {
    const page = data.get(route === '/about-us/' ? 'AboutPage' : 'ContactPage')
    verify(page?.url === origin + route && page.mainEntity?.['@id'] === agency?.['@id'], `${route} agency reference`)
  }
  verify(data.has('Product') === confirmed.has(route), `${route} package markup requires a confirmed price`)
  if (isTour) {
    const trip = data.get('TouristTrip')
    const summary = normalize($('.trip-summary').text())
    const words = summary.split(/\s+/).length
    verify(trip?.name === $('h1').text() && trip.description === summary, `${route} visible trip data`)
    verify(words >= 40 && words <= 60, `${route} direct answer length (${words} words)`)
    verify($('#overvieww a[href^="/tours/"]').length > 0, `${route} contextual planning guides`)
    const tour = confirmed.get(route)
    if (tour) {
      const rate = tour.price
      const product = data.get('Product')
      const offer = product?.offers
      verify(product?.name === trip?.name && product?.description === summary && product?.url === origin + route, `${route} visible package details`)
      verify(product?.brand?.['@type'] === 'Brand' && product.brand.name === agency?.name, `${route} tour brand`)
      verify(offer?.['@id'] && offer['@id'] === trip?.offers?.['@id'] && offer.priceCurrency === 'USD' &&
        offer.seller?.['@id'] === agency?.['@id'] && offer.url === origin + route + '#departure' && !offer.availability, `${route} offer details`)
      const rows = $('#departure td[data-label="Price (USD)"]').toArray()
      if (tour.confirmedSeasonalRates) {
        const prices = rows.map(td => Number($(td).text().replace(/^US\$/, '').replaceAll(',', '')))
        const low = Math.min(...prices)
        const high = Math.max(...prices)
        verify(offer?.['@type'] === 'AggregateOffer' && offer.lowPrice === low && offer.highPrice === high &&
          offer.offerCount === rows.length && !('price' in offer), `${route} seasonal offer`)
        verify(rate === 'US$' + low.toLocaleString('en-US') + '–' + high.toLocaleString('en-US') &&
          $('#departure .standard-rate').text().includes(rate) && summary.includes(rate), `${route} seasonal rates visible`)
        verify(rows.length === tour.departures.length && rows.every((td, i) =>
          $(td).text() === tour.departures[i].price && $(td).siblings('[data-label="Season"]').text() === tour.departures[i].start
        ), `${route} prices for each season`)
        verify(home(`.tour-card:has(a[href="${route}"]) .price`).first().text().replace(/\s/g, '') === rate, `${route} homepage range`)
      } else {
        verify(offer?.['@type'] === 'Offer' && rate === 'US$' + offer.price?.toLocaleString('en-US') &&
          $('#departure .standard-rate').text().includes(`${rate} per person`), `${route} visible standard rate`)
        verify(rows.length && rows.every(td => $(td).text() === rate), `${route} sample rates`)
      }
      const catalogue = routes.get('/tour/')
      verify(catalogue(`.destination-card[href="${route}"] strong`).text().replace(/\s/g, '').includes(rate), `${route} catalogue price`)
    }
  }
  if (route.startsWith('/tour-type/')) verify(data.get('Service')?.name === $('h1').text(), `${route} service data`)
  if (route === '/blogs/' || route === '/tour/' || route.startsWith('/tour-type/')) {
    const list = data.get('ItemList')
    const cards = $(route === '/blogs/' ? '.guide-library a' : '.destination-grid a.destination-card').toArray()
    verify(cards.length > 0 && list?.numberOfItems === cards.length && list.itemListElement.length === cards.length &&
      cards.every((card, index) => {
        const entry = list.itemListElement[index]
        const label = route === '/blogs/' ? $(card).clone().find('[aria-hidden="true"]').remove().end().text() : $(card).find('h3').text()
        return entry.position === index + 1 && entry.name === label && entry.url === origin + $(card).attr('href')
      }), `${route} ItemList must match the visible links in order`)
  }
  if (route.startsWith('/tours/')) {
    const article = data.get('BlogPosting')
    const words = normalize($('.article-body .rich-text p').first().text()).split(/\s+/).length
    verify(words >= 40 && words <= 60, `${route} guide opening answer (${words} words)`)
    verify(article?.headline === $('h1').text() && article.author?.name && article.datePublished, `${route} article data`)
    verify($('time').toArray().some(el => $(el).attr('datetime') === article?.datePublished), `${route} visible publication date`)
    verify($('meta[property="article:published_time"]').attr('content') === article.datePublished, `${route} social publication date`)
    if (article.dateModified) {
      verify($('meta[property="article:modified_time"]').attr('content') === article.dateModified, `${route} social modification date`)
    }
  }
  if (isTour || expectedFaqRoutes.has(route)) verify(faqs.length > 0, `${route} missing FAQ data`)
  if (route === baseCampTour || route === baseCampGuide) {
    const intro = route === baseCampTour ? $('.trip-summary') : $('.article-body .rich-text p').first()
    verify(normalize(intro.text()).includes(baseCampRate), `${route} per-person price in introduction`)
    verify($('meta[name="description"]').attr('content')?.includes(baseCampRate), `${route} per-person price in metadata`)
    verify(faqs.some(faq => faq.acceptedAnswer.text.includes(baseCampRate)), `${route} FAQ per-person price`)
    verify(!/(?:\$\s*2,?100\b|\b2,?100\s*\$)/.test(visible), `${route} old K2 price still present`)
  }
  if (route === '/tours/pakistan-trekking-permit/') verify(data.has('HowTo'), `${route} missing how-to data`)
  for (const question of faqs) {
    const answer = normalize(load(question.acceptedAnswer.text).text())
    verify(visible.includes(normalize(question.name)) && visible.includes(answer), `${route} FAQ content differs: ${question.name}`)
  }
  if (data.has('HowTo')) {
    const steps = data.get('HowTo').step
    verify(steps.length > 1 && steps.every(step => visible.includes(normalize(step.text))), `${route} visible how-to steps`)
  }
}

for (const [route, $] of routes) {
  if (route === '/admin/') {
    const robots = $('meta[name="robots"]').attr('content') || ''
    verify(robots.includes('noindex') && robots.includes('nofollow') && !indexedRoutes.has(route), 'Private admin indexing')
    verify(!$('script[src*="analytics.ahrefs.com"], .site-header, footer, .trip-bar').length, 'Admin must exclude tracking and public navigation')
    continue
  }
  const legacy = route === '/category/tours/'
  const title = normalize($('head title').text())
  const description = normalize($('meta[name="description"]').attr('content') ?? '')
  const canonical = $('link[rel="canonical"]').attr('href')
  const analytics = $('script[src="https://analytics.ahrefs.com/analytics.js"]')
  const hasTracker = analytics.length === 1 && analytics.is('head script[async]') && analytics.attr('data-key')?.trim()
  verify(staging ? analytics.length === 0 : hasTracker, `${route} Ahrefs Analytics installation`)
  const robotsMeta = ($('meta[name="robots"]').attr('content') ?? '').split(',').map(directive => directive.trim())
  verify(title.length >= 50 && title.length <= 60 && !titles.has(title), `${route} unique 50–60 character title (${title.length})`)
  verify(description.length >= 140 && description.length <= 160 && !descriptions.has(description), `${route} unique 140–160 character description (${description.length})`)
  titles.add(title)
  descriptions.add(description)
  verify($('link[rel="canonical"]').length === 1 && canonical === origin + (legacy ? '/blogs/' : route), `${route} canonical`)
  verify(robotsMeta.includes(legacy || staging ? 'noindex' : 'index') && robotsMeta.includes(staging ? 'nofollow' : 'follow'), `${route} robots meta`)
  verify(indexedRoutes.has(route) === (!legacy && !staging), `${route} sitemap membership`)

  const social = name => $(`meta[property="og:${name}"]`).attr('content')
  const twitter = name => $(`meta[name="twitter:${name}"]`).attr('content')
  verify(social('title') === title && social('description') === description && social('url') === canonical, `${route} Open Graph text`)
  verify(social('image:width') === '1200' && social('image:height') === '630' && social('image:alt'), `${route} Open Graph image metadata`)
  verify(twitter('title') === title && twitter('description') === description && twitter('card') === 'summary_large_image' && twitter('image') === social('image'), `${route} Twitter Card`)
  verify(social('image')?.startsWith(`${origin}/social/`), `${route} social image URL`)
  if (social('image')) socialImages.add(new URL(social('image')).pathname.slice(1))

  verify($('main').length === 1 && $('h1').length === 1, `${route} main and H1`)
  const headings = $('main').find('h1, h2, h3, h4, h5, h6').toArray().map(el => Number(el.name.slice(1)))
  verify(headings.every((level, index) => index === 0 || level <= headings[index - 1] + 1), `${route} heading hierarchy`)
  verify(!$('img:not([width]), img:not([height]), img:not([alt])').length, `${route} image dimensions and alt`)
  verify(!$('img:not([data-nimg])').length, `${route} Next.js images`)
  verify(!$('a[href="https://visitgilgitbaltistan.gov.pk/pages/news/47"]').length, `${route} unavailable permit advisory`)
  for (const el of $('picture source[srcset]').toArray()) {
    for (const candidate of el.attribs.srcset.split(',')) {
      const [src, descriptor] = candidate.trim().split(/\s+/)
      const url = new URL(src,origin + route)
      if (url.origin !== origin) continue
      const file = decodeURIComponent(url.pathname.slice(1))
      verify(/^\d+w$/.test(descriptor), `${route} missing responsive width for ${file}`)
      const width = parseInt(descriptor,10)
      verify(!sourceWidths.has(file) || sourceWidths.get(file) === width, `${file} conflicting widths`)
      sourceWidths.set(file,width)
    }
  }
  for (const el of $('img').toArray()) {
    const src = $(el).attr('src')
    if (!src) {
      verify(false, `${route} missing image source`)
      continue
    }
    const image = new URL(src, origin + route)
    if (image.origin === origin) pageImages.add(decodeURIComponent(image.pathname.slice(1)))
  }
  verify($('img').toArray().every(el => $(el).attr('alt')?.trim() || $(el).is('[aria-hidden="true"]')),
    `${route} image without a description`)
  verify($('.brand img').toArray().every(el => $(el).attr('alt')?.trim()), `${route} missing logo link text`)
  if ($('.story-gallery').length) {
    verify($('.story-gallery img:not([aria-hidden="true"])').length === 1, 'Only the current story photo should be announced')
  }
  verify($('link[rel="preload"][as="image"]').length === 1, `${route} single image preload`)
  verifySchema(route, $)
  verify($('[id]').length === anchorsByRoute.get(route).size, `${route} duplicate anchor IDs`)

  const links = new Set()
  for (const el of $('a[href]').toArray()) {
    const href = $(el).attr('href').trim()
    const link = new URL(href, origin + route)
    if (!['http:', 'https:'].includes(link.protocol) || link.hostname.replace(/^www\./, '') !== domain) continue
    verify(link.origin === origin, `${route} non-canonical internal link ${link.href}`)
    const pathname = decodeURIComponent(link.pathname)
    const destination = pathname.endsWith('/') ? pathname : `${pathname}/`
    internalLinkCount++
    if (routes.has(destination)) {
      const canonicalPath = destination === '/category/tours/' ? '/blogs/' : destination
      if (!href.startsWith('#')) {
        verify(pathname === canonicalPath, `${route} links through a redirect at ${pathname}. Use ${canonicalPath}`)
      }
      links.add(destination)
      if (link.hash && !link.hash.startsWith('#:~:text=')) {
        verify(anchorsByRoute.get(destination).has(decodeURIComponent(link.hash.slice(1))), `${route} links to missing section ${destination}${link.hash}`)
      }
    } else {
      filesLinked.add(pathname)
    }
  }
  linksByRoute.set(route, links)

  if (route !== '/tour/' && route.startsWith('/tour/')) {
    const tabs = $('.tour-tabs a').toArray().map(el => $(el).attr('href'))
    const anchors = $('[id]').toArray().map(el => `#${$(el).attr('id')}`)
    verify(tabs.includes('#inclusions') && tabs.includes('#tour-enquiry'), `${route} inclusions and enquiry links`)
    verify(tabs.every(href => anchors.filter(anchor => anchor === href).length === 1), `${route} unique tour section targets`)
    const planner = $('#tour-enquiry')
    verify(planner.find('form').length === 1 && planner.find('select[name="tour"] option[selected]').text() === $('h1').text(), `${route} preselected enquiry tour`)
  }
}

for (const route of routes.keys()) {
  if (!route.startsWith('/tours/')) continue
  const sources = [...linksByRoute].filter(([from, links]) => from !== route && links.has(route) && from !== '/category/tours/')
  verify(sources.length >= 2, `${route} linked from only ${sources.length} other pages`)
}

for (const filename of filesLinked) {
  const destination = path.join(output, filename)
  const info = await stat(destination).catch(() => null)
  verify(info?.isFile(), `Missing internal link target ${filename}`)
}

const checkedImages = new Set([...pageImages, ...socialImages, ...sourceWidths.keys()])
for (const filename of checkedImages) {
  const info = await stat(path.join(output, filename)).catch(() => null)
  verify(info?.isFile(), `Missing exported image ${filename}`)
  if (info && sourceWidths.has(filename)) {
    const {width} = await sharp(path.join(output,filename)).metadata()
    verify(width === sourceWidths.get(filename), `${filename} incorrect responsive width`)
  }
  if (info) verify(info.size < 1_000_000, `${filename} weighs ${info.size} bytes. Keep images below 1 MB.`)
}

for (const filename of socialImages) {
  const image = await sharp(path.join(output, filename)).metadata()
  verify(image.width === 1200 && image.height === 630, `${filename} actual social image size`)
}

for (const url of sitemapURLs) verify(url.startsWith(`${origin}/`) && routes.has(new URL(url).pathname), `${url} exported sitemap URL`)
verify(indexedRoutes.size === sitemapURLs.length, 'Sitemap contains duplicate URLs')
const indexEntries = sitemapIndex('loc').map((_, el) => sitemapIndex(el).text()).get()
const expectedEntries = staging ? [] : [`${origin}/sitemap.xml`, `${origin}/local-sitemap.xml`]
verify(indexEntries.length === expectedEntries.length && expectedEntries.every(url => indexEntries.includes(url)), 'Sitemap index entries')
verify(localSitemap('url > loc').text() === `${origin}/locations.kml`, 'Local sitemap location URL')

if (!staging) {
  for (const crawler of ['*', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended']) {
    const directives = robots.split(/\r?\n\r?\n/).find(group => group.split(/\r?\n/).includes(`User-Agent: ${crawler}`))
    verify(directives?.includes('Allow: /') && directives.includes('Disallow: /admin') && directives.includes('Disallow: /auth'), `${crawler} public and private robots paths`)
  }
  verify(robots.includes(`${origin}/sitemap_index.xml`), 'Robots sitemap reference')
}

const linksFromHome = new Map([['/', 0]])
for (const [route, depth] of linksFromHome) {
  if (depth === 3) continue
  for (const destination of linksByRoute.get(route)) {
    if (!linksFromHome.has(destination)) linksFromHome.set(destination, depth + 1)
  }
}
for (const route of indexedRoutes) verify(linksFromHome.has(route), `${route} is more than three links from the homepage`)
for (const match of llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
  const link = new URL(match[1])
  verify(link.origin === origin && routes.has(link.pathname), `${match[1]} from llms.txt`)
}

const notFound = load(await read('404.html'))
verify(notFound('meta[name="robots"]').toArray().some(el => notFound(el).attr('content').includes('noindex')), '404 noindex')
verify(/RedirectMatch 301 [^\n]+ \/blogs\//.test(await read('.htaccess')), 'Legacy archive redirect included in export')

if (failures.length) {
  console.error(failures.map(message => `- ${message}`).join('\n'))
  process.exitCode = 1
} else {
  console.log(`${routes.size} exported routes, ${indexedRoutes.size} sitemap URLs, ${socialImages.size} social images and ${linksFromHome.size} reachable pages passed.`)
  console.log(`${internalLinkCount} internal link references passed, including section anchors.`)
  console.log(`${checkedImages.size} unique page and social images passed the 1 MB size check.`)
  console.log('Structured data:', Object.fromEntries(graphCounts))
}
