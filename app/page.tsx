import Link from 'next/link'
import { HomeTrips } from '../components/home-trips'
import { MountainPanorama } from '../components/mountain-panorama'
import { CompareTreks } from '../components/compare-treks'
import { destinationCard } from '../content/destinations'
import schedule from '../content/generated-departures.json'
import { departureMonths, effort, pakistanDate } from '../lib/trip-search'
import './home-trips.css'
import './mountain-panorama.css'
import './compare-treks.css'
import { JsonLd } from '../components/json-ld'
import { Accordion, RichText } from '../components/rich-text'
import { TrekRoute } from '../components/trek-route'
import { Arrow, GuideCard, PhotoImage, SectionHeading, TourCard } from '../components/ui'
import { catalog, featured, guidesByPath, hero, meta, site } from '../lib/site'
import { faqSnippet, website } from '../lib/structured-data'

export const metadata = meta('/', site.homepage.seoTitle, site.homepage.description)

const highlights = [
  ['Expertly curated experiences', 'Tailored itineraries for immersive K2 Base Camp treks.'],
  ['Trusted local guides & team', 'Experienced Balti guides and expedition staff from Gilgit-Baltistan.'],
  ['Transparent pricing', 'Ask for a clear breakdown of permits, porters, meals, flights and trip inclusions.'],
  ['Group & private options', 'Flexible itineraries for solo travellers, friends and private groups.'],
]

const reviews = [
  ['Jessica Meyers', 'The guides made the Baltoro Glacier trek feel safe and magical. Views of K2 were worth every step!'],
  ['Daniel Kim', 'Best adventure of my life – authentic Pakistan experience with top-notch support.'],
  ['Emily Chan', 'Our Balti guides were absolute legends—knowledgeable, patient, and always putting safety first while sharing incredible stories about the region.'],
]

const featuredPhotos: Record<string, string> = {
  '/tour/hunza-valley/': '/media/h7-08427977f5.webp',
}

const homeGuideCovers = [
  ['/tours/pakistan-trekking-permit/', '/media/walking-along-goro-1-camp-baltoro-cf5ff1f45a.webp'],
  ['/tours/trango-towers-tour/', '/media/great-trango-k2-base-camp-trek-0bd3a39378.webp'],
  ['/tours/k2-base-camp-trek-cost/', '/media/concordia-camp-k2-base-camp-trek-1306e5ab04.webp'],
] as const

function PartnerStrip() {
  const draw = (copy: boolean) => (
    <div className="partner-group" aria-hidden={copy ? true : undefined}>
      {site.partners.map(partner => (
        <div className="partner" key={partner.label}>
          {'href' in partner && partner.href
            ? <a href={partner.href} tabIndex={copy ? -1 : 0} target="_blank" rel="noreferrer"><PhotoImage src={partner.src} alt={partner.label} /></a>
            : <PhotoImage src={partner.src} alt={partner.label} />}
        </div>
      ))}
    </div>
  )
  return <section className="partner-strip wrap" aria-label="Affiliations and partners">
    <div className="partner-clip"><div className="partner-track">{draw(false)}{draw(true)}</div></div>
  </section>
}

export default function Home() {
  const trips = catalog.map(tour => {
    const { path, label, image, category, price, duration } = destinationCard(tour)
    return { path, title: label, image, category, price, duration, level: effort(tour), months: departureMonths(tour.departures) }
  })
  const travelGuides = homeGuideCovers.flatMap(([path, image]) => {
    const guide = guidesByPath.get(path)
    return guide ? [{ ...guide, image }] : []
  })
  const founder = site.homepage.founderGallery[0]

  return (
    <>
      <section className="home-hero">
        <PhotoImage src={hero} className="backdrop" eager />
        <div className="wrap hero-copy">
          <h1>Trek to K2 Base Camp</h1>
          <p>Journey through the Karakoram with experienced local guides.</p>
          <div className="button-row">
            <Link className="button button-orange" href="/tour-type/trekking/">Explore Treks <Arrow /></Link>
            <Link className="button button-light" href="/contact-us/#plan">Plan a Custom Trip</Link>
          </div>
        </div>
      </section>

      <section className="wrap trek-route" id="k2-route" aria-label="K2 Base Camp route guide">
        <SectionHeading title="Skardu to K2 Base Camp" href="/tour/k2-base-camp-trek/#itenery" link="Full 20-day itinerary">
            See <Link className="text-link" href="/tours/k2-base-camp-trek-blog/">how hard the K2 Base Camp Trek is</Link> or <Link className="text-link" href="/tours/k2-base-camp-trek-cost/">calculate your trek budget <Arrow /></Link>
        </SectionHeading>
        <TrekRoute />
      </section>

      <MountainPanorama />

      <section className="section wrap" id="destinations">
        <SectionHeading title="Featured destinations" href="/tour/" link="View all tours">
          Explore iconic peaks, granite walls and mountain valleys across northern Pakistan.
        </SectionHeading>
        <div className="tour-grid featured-tour-grid">{featured.map(tour => (
          <TourCard key={tour.path} tour={{ ...tour, image: featuredPhotos[tour.path] ?? tour.image }} />
        ))}</div>
      </section>
      <PartnerStrip />

      <section className="wrap founder-section" id="founder" aria-labelledby="founder-heading">
        <h2 id="founder-heading">Meet our founder</h2>
        <div className="founder-panel">
          <div className="founder-profile">
            <div className="founder-photo"><PhotoImage src={founder?.src || hero} alt={founder ? 'Ali Abbas on a mountain trail' : ''} /></div>
            <h3>Ali Abbas</h3>
            <p className="role">Founder & Owner</p>
          </div>
          <div className="founder-copy">
            <RichText html={site.homepage.founders} />
            <div className="founder-actions">
              <dl className="founder-stats">
                <div><dt>Guide experience</dt><dd>10+ years</dd></div>
                <div><dt>Khosar Gang summits</dt><dd>2 at 6,400 m</dd></div>
                <div><dt>International trekkers</dt><dd>100+</dd></div>
              </dl>
              <Link className="button button-orange" href="/contact-us/#plan">Book Your Expedition <Arrow /></Link>
            </div>
          </div>
        </div>
      </section>

      <HomeTrips trips={trips} featuredCount={featured.length} initialDate={pakistanDate()} schedule={schedule} />

      <section className="experience" id="trek-experience" aria-labelledby="trek-experience-heading">
        <div className="wrap experience-inner">
          <div className="experience-intro">
            <figure className="experience-photo">
              <PhotoImage src="/media/concordia-camp-karakoram-831f0910ea.webp" alt="Expedition tents and pack animals below snow-covered peaks" />
              <figcaption>Concordia, Karakoram</figcaption>
            </figure>
            <h2 id="trek-experience-heading">What makes our K2 Base Camp trek different</h2>
            <p>K2 Trekking &amp; Expedition is a travel agency based in Skardu, Gilgit-Baltistan. Our local team leads guided treks, mountaineering expeditions and cultural tours in northern Pakistan. The 20-day K2 Base Camp itinerary follows the Baltoro Glacier through Concordia to the foot of K2.</p>
            <Link className="button button-orange experience-cta" href="/tour/k2-base-camp-trek/">View K2 Base Camp Trek <Arrow /></Link>
          </div>
          <dl className="experience-benefits">
            {highlights.map(([title, body]) => (
              <div key={title}><dt>{title}</dt><dd>{body}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <CompareTreks trips={trips} />

      <section className="section wrap testimonials" aria-labelledby="reviews">
        <h2 id="reviews">What trekkers say</h2>
        <div className="quote-list">
          {reviews.map(([name, quote]) => (
            <figure key={name}>
              <span className="quote-mark" aria-hidden="true">“</span>
              <blockquote>{quote}</blockquote>
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section toned">
        <div className="wrap" id="travel-guides">
          <div className="section-head">
            <h2>Travel guides</h2>
            <a className="text-link" href="/blogs/">View all guides <Arrow /></a>
          </div>
          <div className="guide-grid home-guide-grid">
            {travelGuides.map(guide => <GuideCard key={guide.path} guide={guide} />)}
          </div>
        </div>
      </section>

      <section className="section wrap home-faq" id="planning-faq" aria-labelledby="home-faq-heading">
        <div className="home-faq-intro">
          <PhotoImage className="backdrop" src="/media/spantik-base-camp-087f3cb706.webp" aria-hidden />
          <h2 id="home-faq-heading">Plan your Karakoram trip</h2>
          <p>Answers from our Skardu team.</p>
        </div>
        <Accordion entries={site.homepage.faq} />
      </section>
      <JsonLd value={website} />
      {site.homepage.faq.length > 0 && <JsonLd value={faqSnippet(site.homepage.faq)} />}
    </>
  )
}
