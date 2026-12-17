'use client'

import { useEffect, useState } from 'react'
import type { CardTour } from '../lib/site'
import { email, waMessage } from '../lib/contact'
import { confirmedDates, levels, matches, monthChoices, pakistanDate, type Departure, type Preferences } from '../lib/trip-search'
import { Arrow, PhotoImage, SectionHeading, TourCard } from './ui'

type HomeTrip = Omit<CardTour, 'description'> & { level?: string; months: string }
const emptyFilters: Preferences = { budget: '', duration: '', difficulty: '' }
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const date = (day: string) => dateFormat.format(new Date(day))
const usd = new Intl.NumberFormat('en-US')

type TripChoice = { path: string; start: string }
type PlannerProps = { trips: HomeTrip[]; initialDate: string; schedule: Departure[] }

function Departures({ trips, initialDate, schedule, choice, choose }: PlannerProps & {
  choice: TripChoice; choose: (choice: TripChoice) => void
}) {
  const { path, start } = choice
  const [today, setToday] = useState('')
  const [month, setMonth] = useState('')
  const [group, setGroup] = useState(2)

  // The HTML is statically exported. Recheck dates in Pakistan when the tab is reopened or stays open overnight.
  useEffect(() => {
    const refresh = () => setToday(pakistanDate())
    refresh()
    const timer = window.setInterval(refresh, 60_000)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const trip = trips.find(item => item.path === path) ?? trips[0]
  const choices = monthChoices(today || initialDate)
  const preferred = choices.find(option => option.id === month)
  const dates = confirmedDates(schedule, today, path, preferred?.id)
  const selected = dates.find(row => row.start === start && row.seats >= group)
  const party = group === 1 ? '1 traveller' : group === 21 ? '21+ travellers' : group + ' travellers'
  const timing = selected ? date(selected.start) + ' to ' + date(selected.end) : preferred?.name || 'Flexible dates'
  const enquiry = [
    'Hello K2 Trekking & Expedition, I would like to enquire about the ' + trip.title + '.',
    'Travel dates: ' + timing,
    'Group size: ' + party,
    'Please confirm departure dates, availability, price in USD and what is included.',
  ].join('\n')

  return (
    <section id="departures" className="departure-banner" aria-labelledby="departures-heading" tabIndex={-1}>
      <PhotoImage className="backdrop" src="/media/alpine-departures.webp" aria-hidden />
      <h2 id="departures-heading">Upcoming departures</h2>
      <p>Our Skardu team confirms dates, prices and available places.</p>
      <div className="departure-inputs">
        <label>Trip
          <select value={path} onChange={event => choose({ path: event.target.value, start: '' })}>
            {trips.map(t => <option key={t.path} value={t.path}>{t.title}</option>)}
          </select>
        </label>
        <label>Preferred month
          <select value={preferred?.id ?? ''} onChange={event => { setMonth(event.target.value); choose({ path, start: '' }) }}>
            <option value="">Flexible</option>
            {choices.map(choice => <option key={choice.id} value={choice.id}>{choice.name}</option>)}
          </select>
        </label>
        <label>Group size
          <select value={group} onChange={event => { setGroup(Number(event.target.value)); choose({ path, start: '' }) }}>
            {Array.from({ length: 21 }, (_, i) =>
              <option key={i} value={i + 1}>{i === 0 ? '1 traveller' : i === 20 ? '21+ travellers' : (i + 1) + ' travellers'}</option>)}
          </select>
        </label>
      </div>
      <div className="departure-status" aria-live="polite">
        {dates.length > 0 ? (
          <fieldset>
            <legend>Scheduled departures · Select a date to enquire</legend>
            {dates.map(row => (
              <label key={row.start}>
                <input type="radio" name="departure" checked={selected === row} disabled={row.seats < group}
                  onChange={() => choose({ path, start: row.start })} />
                <span>{date(row.start)} – {date(row.end)} · US$ {usd.format(row.usd)} · {row.seats === 0 ? 'Full' :
                  row.seats + (row.seats === 1 ? ' place' : ' places')} as of {date(row.verifiedOn)}</span>
              </label>
            ))}
            {dates.every(row => row.seats < group) && <span>Ask about an alternative date for your group.</span>}
          </fieldset>
        ) : (
          <p>{trip.months && <>Usual departures · <strong>{trip.months}</strong> · </>}Dates and seats on request</p>
        )}
      </div>
      <div className="button-row">
        <a className="button button-orange" href={waMessage(enquiry)} target="_blank" rel="noreferrer">Enquire on WhatsApp <Arrow /></a>
        <a className="text-link" href={'mailto:' + email + '?subject=' + encodeURIComponent(trip.title + ' enquiry') + '&body=' + encodeURIComponent(enquiry)}>Email us <Arrow /></a>
      </div>
    </section>
  )
}

const options = {
  budget: { name: 'Budget', any: 'Any budget', values: [700, 1000, 1500, 2000, 2500, 5000, 10000, 15000, 20000].map(value => ({
    value: String(value), text: 'Up to US$ ' + usd.format(value),
  })), icon: <path d="M3 11 12 2h9v9l-9 10a1.5 1.5 0 0 1-2 0l-7-7a2 2 0 0 1 0-3ZM16.5 6a1 1 0 1 0 0 2 1 1 0 1 0 0-2Z" /> },
  duration: { name: 'Duration', any: 'Any length', values: [7, 10, 14, 20, 30, 45, 60].map(value => ({
    value: String(value), text: 'Up to ' + value + ' days',
  })), icon: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18" /></> },
  difficulty: { name: 'Difficulty', any: 'All levels', values: levels.map(value => ({ value, text: value })),
    icon: <path d="m2 19 6-11 3 5 5-9 7 15ZM8 19l3-6m2-3 3 2 2.5-3" /> },
}

function AdventureFinder({ trips, featuredCount, onEnquire }: {
  trips: HomeTrip[]; featuredCount: number; onEnquire: (path: string) => void
}) {
  const [filters, setFilters] = useState(emptyFilters)
  const [limit, setLimit] = useState(6)
  const active = Object.values(filters).some(Boolean)
  // Keep the unfiltered first row distinct from the featured trips above.
  const results = active ? trips.filter(trip => matches(trip, filters))
    : [...trips.slice(featuredCount), ...trips.slice(0, featuredCount)]

  function update(next: Preferences) {
    setFilters(next)
    setLimit(6)
  }

  return (
    <section id="trips" className="adventure-finder" aria-label="Find your adventure">
      <SectionHeading title="Find your adventure" href="/tour/" link="Explore all packages">
        Match a trip to your budget, time and experience.
      </SectionHeading>
      <div className="trip-filters" role="group" aria-label="Trip preferences">
        {(Object.keys(options) as (keyof Preferences)[]).map(key => {
          const option = options[key]
          return <label key={key}>
            <svg aria-hidden="true" viewBox="0 0 24 24">{option.icon}</svg>
            {option.name}
            <select value={filters[key]} onChange={event => update({ ...filters, [key]: event.target.value })}>
              <option value="">{option.any}</option>
              {option.values.map(({ value, text }) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
        })}
        <button type="button" disabled={!active} onClick={() => update(emptyFilters)}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6" /></svg>
          Reset
        </button>
      </div>
      <div className="trip-count">
        <strong role="status">{results.length} matching {results.length === 1 ? 'trip' : 'trips'}</strong>
        <span>Based on listed prices and durations. Difficulty is a guide.</span>
        <a className="text-link" href="#compare">Compare treks <Arrow /></a>
      </div>
      {results.length ? <>
        <div className="tour-grid recommended-tour-grid">
          {results.slice(0, limit).map(trip => (
            <TourCard key={trip.path} tour={trip} level={trip.level === 'Expedition' ? undefined : trip.level}>
              {active && <a className="button button-outline check-dates" href="#departures"
                aria-label={'Check dates for ' + trip.title} onClick={() => onEnquire(trip.path)}>
                Check dates <Arrow />
              </a>}
            </TourCard>
          ))}
        </div>
        {limit < results.length && <button type="button" className="button button-outline more-trips"
          onClick={() => setLimit(limit + 6)}>Show more trips ({results.length - limit})</button>}
      </> : (
        <div className="trip-empty">
          <p>Try a higher budget, a longer trip or a different difficulty.</p>
          <button type="button" className="text-link" onClick={() => update(emptyFilters)}>Clear filters</button>
          <a href={waMessage('Hello, can you suggest a custom trip? ' + (Object.keys(options) as (keyof Preferences)[])
            .map(key => options[key].values.find(item => item.value === filters[key])?.text).filter(Boolean).join(' · '))}
            className="text-link" target="_blank" rel="noreferrer">Ask a guide <Arrow /></a>
        </div>
      )}
    </section>
  )
}

export function HomeTrips({ featuredCount, ...planner }: PlannerProps & { featuredCount: number }) {
  const [choice, choose] = useState({ path: planner.trips[0].path, start: '' })
  return (
    <div className="section wrap home-trips">
      <Departures {...planner} choice={choice} choose={choose} />
      <AdventureFinder trips={planner.trips} featuredCount={featuredCount} onEnquire={path => choose({ path, start: '' })} />
    </div>
  )
}
