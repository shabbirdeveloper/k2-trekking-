'use client'

import { useState } from 'react'
import type { CardTour } from '../lib/site'
import { TourCard } from './ui'

export function Catalogue({ tours }: { tours: CardTour[] }) {
  const [term, setTerm] = useState('')
  const needle = term.trim().toLocaleLowerCase('en')
  const visible = needle ? tours.filter(tour => `${tour.title} ${tour.description} ${tour.category}`.toLocaleLowerCase('en').includes(needle)) : tours

  return (
    <>
      <div className="search-row">
        <label>Find a tour<input type="search" value={term} onChange={event => setTerm(event.target.value)} placeholder="Search by destination or trek" /></label>
        <p aria-live="polite">{visible.length} {visible.length === 1 ? 'trip' : 'trips'}</p>
      </div>
      {visible.length > 0
        ? <div className="tour-grid">{visible.map(tour => <TourCard key={tour.path} tour={tour} />)}</div>
        : <p className="empty">No trips match “{term.trim()}”. <button className="text-link" onClick={() => setTerm('')}>Clear search</button></p>}
    </>
  )
}
