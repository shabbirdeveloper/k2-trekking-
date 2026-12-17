import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { hero } from '../lib/contact'
import { imageDimensions, photoDescription } from '../lib/images'
import type { Guide, CardTour } from '../lib/site'

export function Arrow() {
  return <span aria-hidden="true" className="arrow">↗</span>
}

type PhotoProps = {
  src: string
  alt?: string
  eager?: boolean
  className?: string
  'aria-hidden'?: boolean
}

export function PhotoImage({ src, alt, eager = false, className = '', 'aria-hidden': hidden }: PhotoProps) {
  const image = src || hero
  return <Image className={className} src={image} alt={alt ?? photoDescription(image, '')} aria-hidden={hidden}
    {...imageDimensions(image)} preload={eager} loading={eager ? undefined : 'lazy'} />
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
export function tripFacts(tour: Pick<CardTour, 'duration' | 'price'>) {
  const duration = tour.duration && (/days?$/i.test(tour.duration)
    ? tour.duration.replace(/days?$/i, unit => unit.toLowerCase())
    : `${tour.duration} days`)
  const price = tour.price.replace(/\s*(?:(?:US)?\$|USD)\s*/gi, '').trim()
  return { duration, price: /^\d[\d,.\s]*(?:–\d[\d,.]*)?$/.test(price) ? `US$ ${price}` : price }
}

export function TourCard({ tour, priority = false, level, children }: {
  tour: Omit<CardTour, 'description'>; priority?: boolean; level?: string; children?: ReactNode
}) {
  const { duration, price } = tripFacts(tour)
  return (
    <article className="tour-card">
      <Link className="card-image" href={tour.path} tabIndex={-1} aria-hidden="true" prefetch={false}>
        <PhotoImage src={tour.image} alt={tour.image ? tour.title : ''} eager={priority} />
      </Link>
      <div className="card-copy">
        <div className="card-heading">
          <div className="card-meta">
            <span>{tour.category}</span>{duration && <span>{duration}</span>}
            {level && <span>{level}</span>}
          </div>
          <h3><Link href={tour.path} prefetch={false}>{tour.title}</Link></h3>
        </div>
        <div className="card-bottom">
          {price ? <span className="price"><strong>{price}</strong></span> : <span />}
          <Link href={tour.path} className="text-link" aria-label={`View ${tour.title}`} prefetch={false}>View trip <Arrow /></Link>
        </div>
        {children}
      </div>
    </article>
  )
}

export function GuideCard({ guide }: { guide: Guide }) {
  return (
    <article className="guide-card">
      <Link className="guide-card-image" href={guide.path} tabIndex={-1} aria-hidden="true" prefetch={false}>
        <PhotoImage src={guide.image} alt={guide.image ? guide.title : ''} />
      </Link>
      <div className="guide-card-copy">
        <h3><Link href={guide.path} prefetch={false}>{guide.title}</Link></h3>
        <Link className="text-link" href={guide.path} aria-label={`Read ${guide.title}`} prefetch={false}>Read guide <Arrow /></Link>
      </div>
    </article>
  )
}
