import Link from 'next/link'
import type { ReactNode } from 'react'
import { hero } from '../lib/contact'
import type { Guide, CardTour, FAQ, Photo } from '../lib/site'

export function Arrow() {
  return <span aria-hidden="true" className="arrow">↗</span>
}

export function PhotoImage({ src, alt, eager = false, className = '' }: Photo & { eager?: boolean; className?: string }) {
  return <img className={className} src={src || hero} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
}

export function Schema({ value }: { value: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replaceAll('<', '\\u003c') }} />
}

export function RichText({ html }: { html: string }) {
  // The importer strips executable markup, plugin widgets and untrusted URLs.
  return <div className="rich-text" dangerouslySetInnerHTML={{ __html: html }} />
}

export function SectionHeading({ title, children, href, link }: {
  title: string; children?: ReactNode; href?: string; link?: string
}) {
  return (
    <div className="section-head">
      <div><h2>{title}</h2>{children && <p>{children}</p>}</div>
      {href && link && <Link className="text-link" href={href}>{link} <Arrow /></Link>}
    </div>
  )
}

export function Accordion({ entries }: { entries: FAQ[] }) {
  return (
    <div className="accordion">
      {entries.map(({ question, answer }, i) => (
        <details key={`${i}-${question}`}>
          <summary>{question.replace(/^Q\d+:\s*/i, '')}</summary>
          <RichText html={answer.replace(/(<p[^>]*>)A\d+:\s*/i, '$1')} />
        </details>
      ))}
    </div>
  )
}

export function TourCard({ tour, priority = false }: { tour: CardTour; priority?: boolean }) {
  const duration = tour.duration && (/days?$/i.test(tour.duration) ? tour.duration : `${tour.duration} days`)
  const price = tour.price.replace(/\s*(?:(?:US)?\$|USD)\s*/gi, '').trim()
  return (
    <article className="tour-card">
      <Link className="card-image" href={tour.path} tabIndex={-1} aria-hidden="true" prefetch={false}>
        <PhotoImage src={tour.image} alt="" eager={priority} />
      </Link>
      <div className="card-copy">
        <div className="card-meta"><span>{tour.category}</span>{duration && <span>{duration}</span>}</div>
        <h3><Link href={tour.path} prefetch={false}>{tour.title}</Link></h3>
        <div className="card-bottom">
          {price ? <span className="price"><strong>{/^\d[\d,.\s]*$/.test(price) ? 'US$ ' : ''}{price}</strong></span> : <span />}
          <Link href={tour.path} className="text-link" aria-label={`View ${tour.title}`} prefetch={false}>View trek <Arrow /></Link>
        </div>
      </div>
    </article>
  )
}

export function GuideCard({ guide }: { guide: Guide }) {
  return (
    <article className="guide-card">
      <Link className="guide-card-image" href={guide.path} tabIndex={-1} aria-hidden="true" prefetch={false}>
        <PhotoImage src={guide.image} alt="" />
      </Link>
      <div>
        <h3><Link href={guide.path} prefetch={false}>{guide.title}</Link></h3>
        <Link className="text-link" href={guide.path} aria-label={`Read ${guide.title}`} prefetch={false}>Read guide <Arrow /></Link>
      </div>
    </article>
  )
}

export function PageBanner({ title, description, image = hero, parent, children }: {
  title: string; description?: string; image?: string;
  parent?: { title: string; path: string }; children?: ReactNode
}) {
  return (
    <section className="page-banner">
      <PhotoImage className="backdrop" src={image} alt="" eager />
      <div className="wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>{parent && <><span aria-hidden="true">/</span><Link href={parent.path}>{parent.title}</Link></>}
          <span aria-hidden="true">/</span><span aria-current="page">{title}</span>
        </nav>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
    </section>
  )
}
