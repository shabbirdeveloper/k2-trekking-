import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Accordion, Arrow, GuideCard, PageBanner, PhotoImage, RichText, Schema, SectionHeading, TourCard } from '../../components/ui'
import { Catalogue } from '../../components/catalogue'
import { Gallery } from '../../components/gallery'
import { TripPlanner } from '../../components/planner'
import { allPaths, catalog, faqSnippet, formatDate, guides, guidesByPath, hero, meta, organization, origin, site, tourOptions, tourSnippet, toursByPath, travelMonths, type Guide, type Tour } from '../../lib/site'
import { brand, email, location, maps, phoneLabel, telephone, waMessage, whatsapp } from '../../lib/contact'

type PageProps = { params: Promise<{ segments: string[] }> }

const guidesHub = { title: 'Travel guides', path: '/blogs/' }
const toursHub = { title: 'Destinations', path: '/tour/' }
const categories = [
  { title: 'All destinations', path: '/tour/', category: '' },
  { title: 'Treks', path: '/tour-type/trekking/', category: 'Treks' },
  { title: 'Expeditions', path: '/tour-type/expedition/', category: 'Expeditions' },
  { title: 'Cultural tours', path: '/tour-type/tour/', category: 'Tours' },
]

const info = {
  '/tour/': { title: 'Destinations', description: 'Explore guided treks, mountaineering expeditions and cultural tours across northern Pakistan.' },
  '/tour-type/trekking/': { title: 'Treks in Pakistan', description: 'Multi-day treks from the Baltoro Glacier and K2 Base Camp to remote valleys in the Karakoram and Himalaya.' },
  '/tour-type/expedition/': { title: 'Mountaineering expeditions', description: 'Explore Karakoram expeditions with a local team in Skardu, including Trango Towers, Spantik and K2.' },
  '/tour-type/tour/': { title: 'Cultural tours', description: 'Discover the mountain valleys, villages and landscapes of northern Pakistan.' },
  '/blogs/': { title: 'Travel guides', description: 'Route notes, permit information and planning guides for travel in the Karakoram and northern Pakistan.' },
  '/category/tours/': { title: 'Tour and trekking guides', description: 'Browse more travel, trekking and expedition guides from K2 Trekking & Expedition.' },
  '/gallery/': { title: 'Gallery', description: 'Explore the Karakoram, its trails and expeditions in photos.' },
  '/contact-us/': { title: 'Contact us', description: 'Talk to our local Skardu team about trek dates, expedition logistics or a private trip.' },
  '/about-us/': { title: 'About us', description: 'Meet K2 Trekking & Expedition, your local trekking and expedition team in Gilgit-Baltistan.' },
} as const

type InfoPath = keyof typeof info

export const dynamicParams = false
export function generateStaticParams() {
  return allPaths.filter(path => path !== '/').map(path => ({ segments: path.split('/').filter(Boolean) }))
}

const pathname = (segments: string[]) => `/${segments.join('/')}/`

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const path = pathname((await params).segments)
  const item = toursByPath.get(path) || guidesByPath.get(path)
  if (item) return meta(path, item.seoTitle || item.title, item.description, item.image || hero)
  const entry = info[path as InfoPath]
  return entry ? meta(path, `${entry.title} | ${brand}`, entry.description) : {}
}

function TourPage({ tour }: { tour: Tour }) {
  const duration = tour.duration && (/days?$/i.test(tour.duration) ? tour.duration : `${tour.duration} days`)
  const k2FAQ = tour.path === '/tour/k2-base-camp-trek/'
    ? site.homepage.faq.filter(entry => /route of the K2|how long|permit/i.test(entry.question))
    : []
  const faq = tour.faq.length ? tour.faq : k2FAQ
  const related = catalog.filter(entry => entry.category === tour.category && entry.path !== tour.path).slice(0, 3)
  const tabs = [
    ['Overview', '#overvieww'], ['Departures', '#departure'],
    ...(tour.itinerary.length ? [['Itinerary', '#itenery']] : []),
    ...(tour.included || tour.excluded ? [['Inclusions', '#inclusions']] : []),
    ...(faq.length ? [['FAQs', '#tour_faqs']] : []),
  ]
  return (
    <>
      <PageBanner title={tour.title} description={tour.description} image={tour.cover || tour.image} parent={toursHub}>
        <ul className="trip-facts"><li>Pakistan</li>{duration && <li>{duration}</li>}<li>{tour.category}</li></ul>
      </PageBanner>
      <div className="tour-tabs">
        <nav className="wrap" aria-label="Tour sections">{tabs.map(([title, href]) => <a href={href} key={href}>{title}</a>)}</nav>
      </div>

      <div className="wrap detail-grid">
        <div className="detail-main">
          <section id="overvieww">
            <h2 id="overview">Overview</h2>
            <RichText html={tour.overview} />
          </section>

          <section id="departure">
            <h2>Departures and costs</h2>
            {tour.departures.length > 0 ? <>
              <p className="section-note">Ask us to confirm the departure year, price and availability before making travel plans.</p>
              <div className="table-frame">
                <table className="departure-table">
                  <caption className="sr-only">Published departure dates and prices in US dollars</caption>
                  <thead><tr><th scope="col">Start</th><th scope="col">End</th><th scope="col">Price (USD)</th><th scope="col">Availability</th><th scope="col"><span className="sr-only">Enquire</span></th></tr></thead>
                  <tbody>{tour.departures.map((row, i) => <tr key={`${row.start}-${i}`}>
                    <td data-label="Start">{row.start}</td>
                    <td data-label="End">{row.end}</td>
                    <td data-label="Price (USD)">{row.price}</td>
                    <td data-label="Availability">{row.availability}</td>
                    <td><a className="text-link" href={waMessage(`Hello, could you confirm the year, price and availability for ${tour.title}, departing ${row.start}?`)} target="_blank" rel="noreferrer">Enquire <Arrow /></a></td>
                  </tr>)}</tbody>
                </table>
              </div>
            </> : <p>Contact our team for departure dates and a quote for your group.</p>}
          </section>

          {tour.itinerary.length > 0 && <section id="itenery">
            <h2 id="itinerary">Itinerary</h2>
            <div className="accordion days">
              {tour.itinerary.map((day, index) => <details key={`${day.title}-${index}`} open={index === 0}>
                <summary>{day.title}</summary>
                {(day.altitude || day.location) && <p className="day-facts">{[day.location, day.altitude].filter(Boolean).join(' · ')}</p>}
                <RichText html={day.html} />
              </details>)}
            </div>
          </section>}

          {tour.highlights && <section id="highlight"><RichText html={tour.highlights.replace(/^([\s\S]*?)<h2>\s*HIGHLIGHTS?\s*<\/h2>/i, '$1')} /></section>}

          {(tour.included || tour.excluded) && <section id="inclusions">
            <h2>Inclusions and exclusions</h2>
            <div className="accordion">
              {tour.included && <details id="inclusion" open><summary>Inclusions</summary><RichText html={tour.included} /></details>}
              {tour.excluded && <details id="exclusion"><summary>Exclusions</summary><RichText html={tour.excluded} /></details>}
            </div>
          </section>}
          {faq.length > 0 && <section id="tour_faqs"><h2>Frequently asked questions</h2><Accordion entries={faq} /></section>}
          {tour.gallery.length > 0 && <section aria-label="Trip photos"><h2>Trip photos</h2><Gallery photos={tour.gallery.slice(0, 8)} /></section>}
        </div>
        <aside className="detail-aside">
          <TripPlanner id="tour-enquiry" tours={tourOptions} months={travelMonths} selected={tour.title} />
          <div className="aside-contact"><strong>Talk to our Skardu team</strong><a href={`tel:${telephone}`}>{phoneLabel}</a><a href={`mailto:${email}`}>{email}</a></div>
        </aside>
      </div>
      {related.length > 0 && <section className="section toned"><div className="wrap">
        <SectionHeading title="Explore more trips" href="/tour/" link="All destinations" />
        <div className="tour-grid">{related.map(entry => <TourCard key={entry.path} tour={entry} />)}</div>
      </div></section>}
      <Schema value={tourSnippet(tour)} />
      {faq.length > 0 && <Schema value={faqSnippet(faq)} />}
    </>
  )
}

function Article({ guide }: { guide: Guide }) {
  const formattedDate = formatDate(guide.date)
  return (
    <>
      <PageBanner title={guide.title} description={guide.description} image={guide.image} parent={guidesHub}>
        {formattedDate && <p className="article-date"><time dateTime={guide.date}>{formattedDate}</time></p>}
      </PageBanner>
      <div className={`wrap article-grid ${guide.toc.length ? '' : 'without-contents'}`}>
        {guide.toc.length > 0 && <aside><details className="article-contents" open>
          <summary>Contents</summary>
          <nav aria-label="Contents">{guide.toc.map(item => <a key={item.id} href={`#${item.id}`}>{item.title}</a>)}</nav>
        </details></aside>}
        <article className="article-body">
          <RichText html={guide.content} />
          <Link href="/blogs/" className="text-link">All travel guides <Arrow /></Link>
        </article>
      </div>
      <Schema value={{
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: guide.title,
        description: guide.description, image: origin + (guide.image || hero),
        url: origin + guide.path, mainEntityOfPage: origin + guide.path,
        datePublished: guide.date || undefined, dateModified: guide.modified || undefined,
        publisher: { '@id': organization['@id'] }, author: { '@id': organization['@id'] },
      }} />
    </>
  )
}

function IndexPage({ path, title, description }: { path: InfoPath; title: string; description: string }) {
  const chosen = categories.find(item => item.path === path)
  if (chosen) {
    const items = catalog.filter(tour => !chosen.category || tour.category === chosen.category)
      .map(({ path, title, description, category, price, duration, image }) => ({ path, title, description, category, price, duration, image }))
    return (
      <>
        <PageBanner title={title} description={description} />
        <section className="section wrap">
          <nav className="filter-links" aria-label="Tour categories">{categories.map(item =>
            <Link key={item.path} href={item.path} aria-current={path === item.path ? 'page' : undefined}>{item.title}</Link>
          )}</nav>
          <Catalogue tours={items} />
        </section>
      </>
    )
  }

  if (path === '/blogs/' || path === '/category/tours/') {
    return <><PageBanner title={title} description={description} /><section className="section wrap"><div className="guide-grid guide-index">{guides.map(guide => <GuideCard key={guide.path} guide={guide} />)}</div></section></>
  }

  if (path === '/gallery/') {
    const photos = [...new Map([...site.gallery, ...catalog.slice(0, 14).filter(tour => tour.image).map(tour => ({ src: tour.image, alt: tour.title }))].map(photo => [photo.src, photo])).values()]
    return <><PageBanner title={title} description={description} /><section className="section wrap"><Gallery photos={photos} /></section></>
  }

  if (path === '/about-us/') {
    const photo = site.homepage.founderGallery[0]
    return <><PageBanner title={title} description={description} /><section className="section wrap split about-grid">
      <div className="prose-column"><RichText html={site.about} /><Link href="/contact-us/" className="button button-orange">Contact our team <Arrow /></Link></div>
      <figure><PhotoImage src={photo?.src || hero} alt="K2 Trekking and Expedition team photos from Gilgit-Baltistan" /><figcaption><strong>Ali Abbas</strong> · Founder & Owner</figcaption></figure>
    </section></>
  }

  return <><PageBanner title={title} description={description} /><section className="section wrap split contact-grid">
    <div>
      <h2>Our Skardu office</h2>
      <address>{location}</address>
      <dl>
        <div><dt>Phone</dt><dd><a href={`tel:${telephone}`}>{phoneLabel}</a></dd></div>
        <div><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>
      </dl>
      <div className="button-row"><a className="button button-orange" href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp <Arrow /></a><a className="button button-outline" href={maps} target="_blank" rel="noreferrer">Get directions <Arrow /></a></div>
    </div>
    <TripPlanner tours={tourOptions} months={travelMonths} expanded />
  </section></>
}

export default async function SitePage({ params }: PageProps) {
  const path = pathname((await params).segments)
  const tour = toursByPath.get(path)
  if (tour) return <TourPage tour={tour} />
  const guide = guidesByPath.get(path)
  if (guide) return <Article guide={guide} />
  const entry = info[path as InfoPath]
  if (!entry) notFound()
  return <IndexPage path={path as InfoPath} {...entry} />
}
