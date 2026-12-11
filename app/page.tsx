import Link from 'next/link'
import { Accordion, Arrow, GuideCard, PhotoImage, RichText, Schema, SectionHeading, TourCard } from '../components/ui'
import { TripPlanner } from '../components/planner'
import { catalog, faqSnippet, featured, guides, guidesByPath, hero, meta, site, tourOptions, travelMonths } from '../lib/site'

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
  const otherTrips = catalog.filter(tour => !featured.some(item => item.path === tour.path)).slice(0, 6)
  const travelGuides = ['/tours/pakistan-trekking-permit/', '/tours/trango-towers-tour/', '/tours/k2-base-camp-trek-cost/']
    .map(path => guidesByPath.get(path))
    .filter((guide): guide is (typeof guides)[number] => Boolean(guide))
  const founder = site.homepage.founderGallery[0]

  return (
    <>
      <section className="home-hero">
        <PhotoImage src={hero} alt="" className="backdrop" eager />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <h1>Trek to K2<br />Base Camp</h1>
            <p>Journey through the Karakoram with experienced local guides.</p>
            <div className="button-row">
              <Link className="button button-orange" href="/tour-type/trekking/">Explore Treks <Arrow /></Link>
              <a className="button button-light" href="#plan">Plan a Custom Trip</a>
            </div>
          </div>
          <TripPlanner tours={tourOptions} months={travelMonths} />
        </div>
      </section>

      <section className="section wrap" id="destinations">
        <SectionHeading title="Featured destinations" href="/tour/" link="View all tours">
          Explore iconic peaks, granite walls and mountain valleys across northern Pakistan.
        </SectionHeading>
        <div className="tour-grid">{featured.map(tour => <TourCard tour={tour} key={tour.path} />)}</div>
      </section>
      <PartnerStrip />

      <section className="founder-section" aria-labelledby="founder-heading">
        <div className="founder-photo"><PhotoImage src={founder?.src || hero} alt="K2 Trekking and Expedition team in the Karakoram" /></div>
        <div className="founder-copy">
          <h2 id="founder-heading">Ali Abbas</h2>
          <p className="role">Founder & Owner</p>
          <RichText html={site.homepage.founders} />
          <dl className="founder-stats">
            <div><dt>Guide experience</dt><dd>10+ years</dd></div>
            <div><dt>Khosar Gang summits</dt><dd>2 at 6,400 m</dd></div>
            <div><dt>International trekkers</dt><dd>100+</dd></div>
          </dl>
          <Link className="button button-orange" href="/contact-us/#plan">Book Your Expedition <Arrow /></Link>
        </div>
      </section>

      <section className="section wrap">
        <SectionHeading title="Trips for you" href="/tour/" link="Explore all packages">
          Guided adventures from multi-day glacier treks to technical expeditions.
        </SectionHeading>
        <div className="tour-grid">{otherTrips.map(tour => <TourCard tour={tour} key={tour.path} />)}</div>
      </section>

      <section className="experience">
        <div className="wrap section experience-inner">
          <div>
            <h2>What makes our K2 Base Camp trek different</h2>
            <p>Trek deep into Pakistan’s Karakoram along the Baltoro Glacier to Concordia and K2 Base Camp with a team based in Skardu.</p>
            <Link className="button button-orange" href="/tour/k2-base-camp-trek/">View K2 Base Camp Trek <Arrow /></Link>
          </div>
          <dl>{highlights.map(([title, body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
        </div>
      </section>

      <section className="section wrap testimonials">
        <SectionHeading title="What trekkers say" />
        <div className="quote-list">{reviews.map(([name, quote]) => <figure key={name}><blockquote>“{quote}”</blockquote><figcaption>{name}</figcaption></figure>)}</div>
      </section>

      <section className="section toned">
        <div className="wrap">
          <SectionHeading title="Travel guides" href="/blogs/" link="View all guides" />
          <div className="guide-grid">{travelGuides.map(guide => <GuideCard key={guide.path} guide={guide} />)}</div>
        </div>
      </section>

      <section className="section wrap split" aria-labelledby="home-faq-heading">
        <div><h2 id="home-faq-heading">Plan your Karakoram trip</h2><p>Answers from our Skardu team.</p></div>
        <Accordion entries={site.homepage.faq} />
      </section>
      {site.homepage.faq.length > 0 && <Schema value={faqSnippet(site.homepage.faq)} />}
    </>
  )
}
