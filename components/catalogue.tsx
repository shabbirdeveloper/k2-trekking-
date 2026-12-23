'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { CardTour } from '../lib/site'
import { PhotoImage, tripFacts } from './ui'

type Destination = CardTour & { label: string }

function TripType({ category }: { category: string }) {
  if (category === 'Treks') return <>
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2v3m0 5v3m0 5v4M4 5h14l3 2.5-3 2.5H4zm16 8H6l-3 2.5L6 18h14z" /></svg>
    Trek
  </>
  if (category === 'Expeditions') return <>
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m1 19 6-11 3 5 5-9 8 15ZM7 19l3-6m2-3 3 2 2.5-3" /></svg>
    Expedition
  </>
  return <>
    <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" /><path d="m16.5 7.5-3 6-6 3 3-6z" /></svg>
    Cultural tour
  </>
}

function DestinationCard({ tour }: { tour: Destination }) {
  const { duration, price } = tripFacts(tour)
  return (
    <article>
      <Link className="destination-card" href={tour.path} prefetch={false}>
        <PhotoImage className="backdrop" src={tour.image} sizes="(max-width: 760px) 92vw, 440px" aria-hidden />
        <span className="destination-type"><TripType category={tour.category} /></span>
        <h3>{tour.label}</h3>
        <div className="destination-facts">
          <strong>{price || 'Enquire for price'}</strong>
          {duration && <span className="destination-duration">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7.5 3v4m9-4v4M3 10h18" />
            </svg>
            {duration.replace(' to ', '–')}
          </span>}
          <svg className="destination-arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
        </div>
      </Link>
    </article>
  )
}

export function Catalogue({ tours }: { tours: Destination[] }) {
  const [term, setTerm] = useState('')
  const needle = term.trim().toLocaleLowerCase('en')
  const visible = needle ? tours.filter(tour => {
    const category = tour.category === 'Tours' ? 'Cultural tours' : tour.category
    return `${tour.label} ${tour.title} ${tour.description} ${category}`.toLocaleLowerCase('en').includes(needle)
  }) : tours

  return (
    <>
      <div className="search-row">
        <label>
          <span className="sr-only">Find a tour</span>
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg>
          <input type="search" value={term} onChange={event => setTerm(event.target.value)} placeholder="Search trips" />
        </label>
        <p aria-live="polite">{visible.length} {visible.length === 1 ? 'trip' : 'trips'}</p>
      </div>
      {visible.length > 0
        ? <div className="destination-grid">{visible.map(tour => <DestinationCard key={tour.path} tour={tour} />)}</div>
        : <p className="empty">No trips match “{term.trim()}”. <button className="text-link" onClick={() => setTerm('')}>Clear search</button></p>}
    </>
  )
}
