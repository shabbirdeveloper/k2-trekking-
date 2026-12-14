'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { comparisonRoute } from '../content/trip-comparison'
import { Arrow, tripFacts } from './ui'

type Option = { path: string; title: string; price: string; level?: string; duration: string }
const startingPair = ['/tour/k2-base-camp-trek/', '/tour/k2-base-camp-trek-and-gondogoro-la-trek/']

export function CompareTreks({ trips }: { trips: Option[] }) {
  const [paths, setPaths] = useState(startingPair)
  const lastPicker = useRef<HTMLSelectElement>(null)
  const selected = paths.map(path => {
    const trip = trips.find(trip => trip.path === path)!
    const { route, metres } = comparisonRoute(path)
    return {
      ...trip, ...tripFacts(trip), route,
      height: metres ? metres.toLocaleString('en-US') + ' m' : 'Ask a guide',
    }
  })
  const rows = [
    ['Listed price', 'price'], ['Duration', 'duration'], ['Difficulty', 'level'],
    ['High point', 'height'], ['Route', 'route'],
  ] as const

  function adjustColumns() {
    if (paths.length === 3) {
      setPaths(paths.slice(0, 2))
      return
    }
    const next = trips.find(trip => trip.level === 'Challenging' && !paths.includes(trip.path))
      ?? trips.find(trip => !paths.includes(trip.path))
    if (!next) return
    setPaths([...paths, next.path])
    requestAnimationFrame(() => {
      const picker = lastPicker.current
      if (!picker) return
      picker.focus({ preventScroll: true })
      const scroller = picker.closest('.compare-scroll')
      if (scroller) scroller.scrollLeft = scroller.scrollWidth
    })
  }

  return (
    <details className="wrap trip-compare" open>
      <summary>
        <h2>Compare treks</h2>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16M12 4v16" /></svg>
      </summary>
      <div id="compare">
        <button className="text-link compare-add" type="button"
          onClick={adjustColumns}>
          <span aria-hidden="true">{paths.length === 3 ? '−' : '+'}</span>
          {paths.length === 3 ? 'Remove third trip' : 'Add a trip'}
        </button>
        <div className="compare-scroll">
          <table className={paths.length === 3 ? 'three-trips' : undefined}>
            <caption className="sr-only">Compare trip prices, duration, difficulty, high point and route</caption>
            <thead>
              <tr>
                <th scope="col">Trip</th>
                {selected.map((trip, index) => (
                  <th key={index} scope="col">
                    <label>
                      <span aria-hidden="true">{trip.title}</span>
                      <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m5 7 5 5 5-5" /></svg>
                      <select aria-label={'Trip ' + (index + 1)} value={trip.path} ref={index === 2 ? lastPicker : null}
                        onChange={event => setPaths(paths.map((item, i) => i === index ? event.target.value : item))}>
                        {trips.map(option => <option key={option.path} value={option.path}
                          disabled={option.path !== trip.path && paths.includes(option.path)}>{option.title}</option>)}
                      </select>
                    </label>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, key]) => (
                <tr key={key}>
                  <th scope="row">{name}</th>
                  {selected.map(trip => <td key={trip.path}>{trip[key] || 'Ask a guide'}</td>)}
                </tr>
              ))}
              <tr>
                <th scope="row"><span className="sr-only">Itineraries</span></th>
                {selected.map(trip => <td key={trip.path}>
                  <Link className="text-link" href={trip.path} prefetch={false} aria-label={'View ' + trip.title + ' itinerary'}>
                    View trip <Arrow />
                  </Link>
                </td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p>Heights and difficulty are approximate. Confirm prices and route details with our Skardu team.</p>
      </div>
    </details>
  )
}
