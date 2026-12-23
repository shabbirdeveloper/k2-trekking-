import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BookingPolicy } from '../../components/booking-policy'
import { TrekBudget } from '../../components/trek-budget'
import { AboutPage } from '../../components/about-page'
import { JsonLd } from '../../components/json-ld'
import { EmailIcon, LocationIcon, PhoneIcon } from '../../components/contact-icons'
import { PageBanner } from '../../components/page-banner'
import { Accordion, articleMarkup, RichText } from '../../components/rich-text'
import { Arrow, PhotoImage, SectionHeading, TourCard } from '../../components/ui'
import { Catalogue } from '../../components/catalogue'
import { Gallery } from '../../components/gallery'
import { PlanningNotes } from '../../components/planning-notes'
import { TripPlanner } from '../../components/planner'
import { allPaths, catalog, formatDate, guides, guidesByPath, hero, legacyGuideArchive, meta, site, tourOptions, toursByPath, travelMonths, type Guide, type Tour } from '../../lib/site'
import { agencyPageSnippet, articleSnippet, faqSnippet, howToSnippet, listSnippet, packageSnippet, serviceSnippet, tourSnippet } from '../../lib/structured-data'
import { brand, email, location, maps, phoneLabel, telephone, waMessage, whatsapp } from '../../lib/contact'
import { destinationCard } from '../../content/destinations'
import { planningForGuide } from '../../content/guide-planning'
import { planningForTour } from '../../content/tour-planning'
import { MountainFeature, MountainPage, MountainReturns, mountainMetadata } from '../../components/mountain-guides'
import { mountainPaths } from '../../lib/mountains'
import '../mountains.css'

type PageProps = { params: Promise<{ segments: string[] }> }

const guidesHub = { title: 'Travel guides', path: '/blogs/' }
const toursHub = { title: 'Destinations', path: '/tour/' }
const featuredGuides = [
  { path: '/tours/is-pakistan-safe-for-tourists/', title: 'Is Pakistan safe for tourists?', src: '/media/skardu-valley-02d675a5eb.webp', alt: 'Lakeside houses beneath the mountains of Skardu Valley' },
  { path: '/tours/pakistan-trekking-permit/', title: 'Pakistan trekking permits', src: '/media/walking-along-goro-1-camp-baltoro-cf5ff1f45a.webp', alt: 'Two trekkers walking near Goro I on the Baltoro Glacier' },
  { path: '/tours/k2-vs-everest-base-camp/', title: 'K2 vs Everest Base Camp', src: '/media/k2-base-camp-karakoram-range-9aef96ced4.webp', alt: 'Expedition tents at a camp in the Karakoram' },
]
const categories = [
  { title: 'All destinations', short: 'All', path: '/tour/', category: '', image: hero },
  { title: 'Treks', path: '/tour-type/trekking/', category: 'Treks', image: '/media/porters-in-snow-lake-9d7396e722.webp' },
  { title: 'Expeditions', path: '/tour-type/expedition/', category: 'Expeditions', image: '/media/snow-lake-trek-in-the-karakoram-d86b889aa8.webp' },
  { title: 'Cultural tours', short: 'Tours', path: '/tour-type/tour/', category: 'Tours', image: '/media/skardu-valley-02d675a5eb.webp' },
]

const info = {
  '/tour/': { title: 'Destinations', description: 'Explore guided treks, mountaineering expeditions and cultural tours across northern Pakistan.' },
  '/tour-type/trekking/': { title: 'Treks in Pakistan', description: 'Multi-day treks from the Baltoro Glacier and K2 Base Camp to remote valleys in the Karakoram and Himalaya.' },
  '/tour-type/expedition/': { title: 'Mountaineering expeditions', description: 'Explore Karakoram expeditions with a local team in Skardu, including Trango Towers, Spantik and K2.' },
  '/tour-type/tour/': { title: 'Cultural tours', description: 'Discover the mountain valleys, villages and landscapes of northern Pakistan.' },
  '/blogs/': { title: 'Travel guides', description: 'Route notes, permit information and planning guides for travel in the Karakoram and northern Pakistan.' },
  [legacyGuideArchive]: { title: 'Tour and trekking guides', description: 'The travel guide library has moved. Find articles about trekking routes, permits, tour planning and mountaineering in the Karakoram and northern Pakistan.' },
  '/gallery/': { title: 'Gallery', description: 'Explore the Karakoram, its trails and expeditions in photos.' },
  '/contact-us/': { title: 'Contact us', description: 'Talk to our local Skardu team about trek dates, expedition logistics or a private trip.' },
  '/about-us/': { title: 'About us', description: 'We’re K2 Trekking & Expedition, a team of guides and climbers from Skardu, Gilgit-Baltistan.' },
} as const

type InfoPath = keyof typeof info

export const dynamicParams = false
export function generateStaticParams() {
  return allPaths.filter(path => path !== '/').map(path => ({ segments: path.split('/').filter(Boolean) }))
}

const pathname = (segments: string[]) => `/${segments.join('/')}/`

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const path = pathname((await params).segments)
  if (path === '/booking-policy/') return meta(path,
    'Booking, Payment & Refund Policy | K2 Trekking Pakistan',
    'Read the booking terms for K2 Trekking and Expedition in Pakistan, including advance payments, balance options, cancellation charges and refund timing.')
  if (mountainPaths.includes(path)) return mountainMetadata(path)
  const item = toursByPath.get(path) || guidesByPath.get(path)
  if (item) return meta(path, item.seoTitle || item.title, item.description, item.image || hero)
  const entry = info[path as InfoPath]
  return entry ? meta(path, `${entry.title} | ${brand}`, entry.description) : {}
}

function TourPage({ tour }: { tour: Tour }) {
  const baseCamp = tour.path === '/tour/k2-base-camp-trek/'
  const duration = tour.duration && (/days?$/i.test(tour.duration) ? tour.duration : `${tour.duration} days`)
  const planning = planningForTour(tour.path)
  const packageData = packageSnippet(tour, planning?.summary)
  const faq = [...(planning?.faq ?? []), ...tour.faq]
  const planningGuides = planning?.guides.flatMap(path => {
    const guide = guidesByPath.get(path)
    return guide ? [guide] : []
  }) ?? []
  const enquiryId = 'tour-enquiry'
  const related = catalog.filter(entry => entry.category === tour.category && entry.path !== tour.path).slice(0, 3)
  const tabs = [
    ['Overview', '#overvieww'], ['Departures', '#departure'],
    ...(tour.itinerary.length ? [['Itinerary', '#itenery']] : []),
    ['Inclusions', '#inclusions'],
    ...(faq.length ? [['FAQs', '#tour_faqs']] : []),
    ['Enquire', `#${enquiryId}`],
  ]
  return (
    <>
      <PageBanner title={tour.title} path={tour.path} description={tour.description} image={tour.cover || tour.image} parent={toursHub}>
        <ul className="trip-facts"><li>Pakistan</li>{duration && <li>{duration}</li>}<li>{tour.category}</li></ul>
      </PageBanner>
      <div className="tour-tabs">
        <nav className="wrap" aria-label="Tour sections">{tabs.map(([title, href]) => <a href={href} key={href}>{title}</a>)}</nav>
      </div>

      <div className="wrap detail-grid">
        <div className="detail-main">
          <section id="overvieww">
            <h2 id="overview">{baseCamp ? 'K2 Base Camp via the Baltoro Glacier' : 'Overview'}</h2>
            {planning && <div className="rich-text"><p className="trip-summary">{planning.summary}</p></div>}
            <RichText html={tour.overview} parentHeading={2} />
            {planningGuides.length > 0 && <div className="rich-text">
              <h3>Planning guides for this trip</h3>
              <ul>{planningGuides.map(guide => <li key={guide.path}><Link href={guide.path} prefetch={false}>{guide.title}</Link></li>)}</ul>
            </div>}
          </section>

          <MountainReturns path={tour.path} />
          <section id="departure">
            <h2>{baseCamp ? 'K2 Base Camp trek price and sample departures' : 'Departures and costs'}</h2>
            {tour.confirmedPerPerson && <p className="standard-rate">The standard rate is <strong>{tour.price} per person</strong>.</p>}
            {tour.confirmedSeasonalRates && <p className="standard-rate">Rates range from <strong>{tour.price}</strong> depending on your travel dates.</p>}
            {planning?.scheduleNote && <p className="section-note">{planning.scheduleNote}</p>}
            {tour.departures.length > 0 ? <>
              <p className="section-note">{tour.confirmedSeasonalRates ? 'Ask our Skardu team to confirm the dates, available places and a written quote for your group.' : 'These are sample dates. Ask our Skardu team to confirm the year, available places and a written quote for your group.'}</p>
              <div className="table-frame">
                <table className="departure-table">
                  <caption className="sr-only">{tour.confirmedSeasonalRates ? 'Seasonal rates in US dollars' : `Sample departure dates and ${tour.confirmedPerPerson ? 'standard per-person' : 'indicative'} prices in US dollars`}</caption>
                  <thead><tr>{tour.confirmedSeasonalRates ? <th scope="col">Season</th> : <><th scope="col">Start</th><th scope="col">End</th></>}<th scope="col">Price (USD)</th><th scope="col">Availability</th><th scope="col"><span className="sr-only">Enquire</span></th></tr></thead>
                  <tbody>{tour.departures.map((row, i) => <tr key={`${row.start}-${i}`}>
                    <td data-label={tour.confirmedSeasonalRates ? 'Season' : 'Start'}>{row.start}</td>
                    {!tour.confirmedSeasonalRates && <td data-label="End">{row.end || 'On request'}</td>}
                    <td data-label="Price (USD)">{tour.confirmedPerPerson ? tour.price : row.price}</td>
                    <td data-label="Availability">On request</td>
                    <td><a className="text-link" href={waMessage(`Hello, could you confirm the year, price and availability for ${tour.title}, departing ${row.start}?`)} target="_blank" rel="noreferrer">Enquire <Arrow /></a></td>
                  </tr>)}</tbody>
                </table>
              </div>
            </> : <p>Contact our team for departure dates and a quote for your group.</p>}
          </section>

          {tour.itinerary.length > 0 && <section id="itenery">
            <h2 id="itinerary">{baseCamp ? '20-day K2 Base Camp trek itinerary' : 'Itinerary'}</h2>
            <div className="accordion days">
              {tour.itinerary.map((day, index) => <details key={`${day.title}-${index}`} open={index === 0}>
                <summary>{day.title}</summary>
                {(day.altitude || day.location) && <p className="day-facts">{[day.location, day.altitude].filter(Boolean).join(' · ')}</p>}
                <RichText html={day.html} parentHeading={2} />
              </details>)}
            </div>
          </section>}

          {tour.highlights && <section id="highlight">
            <h2>Highlights</h2>
            <RichText html={tour.highlights.replace(/^([\s\S]*?)<h2>\s*HIGHLIGHTS?\s*<\/h2>/i, '$1')} parentHeading={2} />
          </section>}

          <section id="inclusions">
            <h2>Inclusions and exclusions</h2>
            {(tour.included || tour.excluded) ? <div className="accordion">
              {tour.included && <details id="inclusion" open><summary>Inclusions</summary><RichText html={tour.included} parentHeading={2} /></details>}
              {tour.excluded && <details id="exclusion"><summary>Exclusions</summary><RichText html={tour.excluded} parentHeading={2} /></details>}
            </div> : <>
              <p>Ask the Skardu team for a written breakdown of what your quote covers, including any transport, accommodation, meals, guide services and permit arrangements.</p>
              <a className="text-link" href={`#${enquiryId}`}>Request a breakdown <Arrow /></a>
            </>}
          </section>
          {faq.length > 0 && <section id="tour_faqs"><h2>Frequently asked questions</h2><Accordion entries={faq} /></section>}
          {tour.gallery.length > 0 && <section aria-label="Trip photos"><h2>Trip photos</h2><Gallery photos={tour.gallery.slice(0, 8)} /></section>}
        </div>
        <aside className="detail-aside">
          <TripPlanner id={enquiryId} tours={tourOptions} months={travelMonths} selected={tour.title} />
          <div className="aside-contact"><strong>Talk to our Skardu team</strong><a href={`tel:${telephone}`}>{phoneLabel}</a><a href={`mailto:${email}`}>{email}</a></div>
        </aside>
      </div>
      {related.length > 0 && <section className="section toned"><div className="wrap">
        <SectionHeading title="Explore more trips" href="/tour/" link="All destinations" />
        <div className="tour-grid">{related.map(entry => <TourCard key={entry.path} tour={entry} />)}</div>
      </div></section>}
      <JsonLd value={tourSnippet(tour, planning?.summary)} />
      {packageData && <JsonLd value={packageData} />}
      {faq.length > 0 && <JsonLd value={faqSnippet(faq)} />}
    </>
  )
}

function Article({ guide }: { guide: Guide }) {
  const isBudget = guide.path === '/tours/k2-base-camp-trek-cost/'
  const formattedDate = formatDate(guide.date)
  const formattedUpdate = formatDate(guide.modified)
  const { faq, howTo } = articleMarkup(guide.content)
  const planning = planningForGuide(guide.path)
  return (
    <>
      <PageBanner title={guide.title} path={guide.path} description={guide.description} image={guide.image} parent={guidesHub}>
        <p className="article-date">
          By <Link href="/about-us/">{brand}</Link>
          {formattedDate && <> · Published <time dateTime={guide.date}>{formattedDate}</time></>}
          {formattedUpdate && formattedUpdate !== formattedDate && <> · Updated <time dateTime={guide.modified}>{formattedUpdate}</time></>}
        </p>
      </PageBanner>
      <div className={`wrap article-grid ${guide.toc.length ? '' : 'without-contents'}`}>
        {guide.toc.length > 0 && <aside><details className="article-contents" open>
          <summary>Contents</summary>
          <nav aria-label="Contents">{guide.toc.map(item => <a key={item.id} href={`#${item.id}`}>{item.title}</a>)}</nav>
        </details></aside>}
        <article className="article-body">
          {planning && <div className="rich-text">
            <p>{planning.summary}</p>
            <p><Link href={planning.next.href} prefetch={false}>{planning.next.label}</Link></p>
          </div>}
          {isBudget && <TrekBudget rate={Number(toursByPath.get('/tour/k2-base-camp-trek/')!.price.replace(/^US\$/, '').replaceAll(',', ''))} />}
          <RichText html={guide.content} />
          <MountainReturns path={guide.path} />
          <Link href="/blogs/" className="text-link">All travel guides <Arrow /></Link>
        </article>
      </div>
      <JsonLd value={articleSnippet(guide)} />
      {faq.length > 0 && <JsonLd value={faqSnippet(faq)} />}
      {howTo && howTo.steps.length > 1 && <JsonLd value={howToSnippet(howTo.name, howTo.steps)} />}
    </>
  )
}

function IndexPage({ path, title, description }: { path: InfoPath; title: string; description: string }) {
  const chosen = categories.find(item => item.path === path)
  if (chosen) {
    const items = catalog.filter(tour => !chosen.category || tour.category === chosen.category).map(destinationCard)
    return (
      <div className="destination-page" data-category={chosen.category}>
        <PageBanner title={title} path={path} description={description} image={chosen.image} parent={path === toursHub.path ? undefined : toursHub} />
        <section className="wrap destinations">
          <h2 className="sr-only">Available trips</h2>
          <nav className="filter-links" aria-label="Tour categories">{categories.map(item =>
            <Link key={item.path} href={item.path} aria-current={path === item.path ? 'page' : undefined}>
              {item.short ? <><span>{item.title}</span><span>{item.short}</span></> : item.title}
            </Link>
          )}</nav>
          <Catalogue tours={items} />
        </section>
        <PlanningNotes path={path} />
        <JsonLd value={listSnippet(title, items)} />
        {chosen.category && <JsonLd value={serviceSnippet(path, title, description)} />}
      </div>
    )
  }

  if (path === legacyGuideArchive) {
    return <><PageBanner title={title} path={path} description={description} /><section className="section wrap">
      <a href={guidesHub.path} className="button button-orange">View all travel guides <Arrow /></a>
    </section></>
  }

  if (path === guidesHub.path) {
    const featuredPaths = new Set(featuredGuides.map(guide => guide.path))
    const otherGuides = guides.filter(guide => !featuredPaths.has(guide.path))
    return <>
      <PageBanner title={title} path={path} description={description} />
      <MountainFeature />
      <div className="section wrap guide-library">
        <section aria-labelledby="featured-guides-heading">
          <h2 id="featured-guides-heading">Start planning</h2>
          <div className="guide-featured">
            {featuredGuides.map(guide => (
              <Link className="guide-featured-link" key={guide.path} href={guide.path} aria-label={guide.title} prefetch={false}>
                <div className="guide-featured-media"><PhotoImage src={guide.src} alt={guide.alt} /></div>
                <div className="guide-featured-copy"><h3>{guide.title}</h3><Arrow /></div>
              </Link>
            ))}
          </div>
        </section>
        <section aria-labelledby="more-guides-heading">
          <h2 id="more-guides-heading">More travel guides</h2>
          <ul className="guide-library-list" role="list">
            {otherGuides.map(guide => (
              <li key={guide.path}><Link href={guide.path} prefetch={false}>{guide.title}<Arrow /></Link></li>
            ))}
          </ul>
        </section>
      </div>
      <JsonLd value={listSnippet(title, [...featuredGuides, ...otherGuides].map(guide => ({ path: guide.path, label: guide.title })))} />
    </>
  }

  if (path === '/gallery/') {
    const photos = [...new Map([...site.gallery, ...catalog.slice(0, 14).filter(tour => tour.image).map(tour => ({ src: tour.image, alt: tour.title }))].map(photo => [photo.src, photo])).values()]
    return <><PageBanner title={title} path={path} description={description} /><section className="section wrap"><Gallery photos={photos} /></section><PlanningNotes path={path} /></>
  }

  if (path === '/about-us/') {
    return <>
      <AboutPage title={title} description={description} path={path} />
      <JsonLd value={agencyPageSnippet(path, title, description)} />
    </>
  }

  if (path !== '/contact-us/') notFound()
  return <>
    <PageBanner title={title} path={path} description={description} />
    <div className="wrap contact-grid" id="contact">
      <section className="contact-office" aria-labelledby="office-title">
        <PhotoImage className="office-photo" src="/media/skardu-valley-02d675a5eb.webp" alt="Red-roofed houses by a lake in Skardu Valley" />
        <h2 id="office-title">Our Skardu office</h2>
        <address>
          <div className="office-location">
            <LocationIcon />
            <div>
              {location}
              <a className="office-directions" href={maps} target="_blank" rel="noreferrer">Get directions <Arrow /></a>
            </div>
          </div>
          <a href={`tel:${telephone}`}>
            <PhoneIcon />
            <span><span className="sr-only">Phone </span>{phoneLabel}</span>
          </a>
          <a href={`mailto:${email}`}>
            <EmailIcon />
            <span><span className="sr-only">Email </span>{email}</span>
          </a>
        </address>
        <a className="button button-light" href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp <Arrow /></a>
      </section>
      <TripPlanner tours={tourOptions} months={travelMonths} expanded />
    </div>
    <PlanningNotes path={path} />
    <JsonLd value={agencyPageSnippet(path, title, description)} />
  </>
}

export default async function SitePage({ params }: PageProps) {
  const path = pathname((await params).segments)
  if (path === '/booking-policy/') return <BookingPolicy />
  if (mountainPaths.includes(path)) return <MountainPage path={path} />
  const tour = toursByPath.get(path)
  if (tour) return <TourPage tour={tour} />
  const guide = guidesByPath.get(path)
  if (guide) return <Article guide={guide} />
  const entry = info[path as InfoPath]
  if (!entry) notFound()
  return <IndexPage path={path as InfoPath} {...entry} />
}
