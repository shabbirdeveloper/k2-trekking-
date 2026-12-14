'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { PhotoImage } from './ui'

// Positions follow the illustrated panorama. Days match the outbound leg of the 20-day trip.
// The shared approach to Paiju uses /tours/gondogoro-la-pass-trek/. Later heights use the K2 itinerary.
const stops = [
  {
    name: 'Skardu', metres: 2230, day: 'Days 2–3', x: 82, y: 335, approach: '',
    photo: '/media/skardu-valley-02d675a5eb.webp', alt: 'Lakeside lodges in the Skardu valley',
    text: 'Meet your guides in Skardu, check your gear and get ready for the jeep ride to Askoli.',
  },
  {
    name: 'Askoli', metres: 3050, day: 'Day 4', x: 233, y: 294, approach: 'C135 304 174 332 200 305 Q212 293',
    photo: '/media/drive-towards-askoli-3856f69535.webp', alt: 'A jeep carrying the team towards Askoli',
    text: 'Ride by jeep to Askoli, the last village before the trail. Spend your first night under canvas.',
  },
  {
    name: 'Jhula', metres: 3100, day: 'Day 5', x: 346, y: 262, approach: 'C298 298 301 268 326 266 Q335 265',
    photo: '/media/img-4360-scaled-06739b56bc.webp', alt: 'A group of trekkers on the K2 trek',
    text: 'Start walking along the Braldu River. Cross the suspension bridges on the way to Jhula camp.',
  },
  {
    name: 'Paiju', metres: 3380, day: 'Days 6–7', x: 459, y: 249, approach: 'C386 252 398 277 436 257 Q445 252',
    photo: '/media/great-trango-k2-base-camp-trek-0bd3a39378.webp', alt: 'A trekker looking up at the granite walls of Trango',
    text: 'Look for the Trango Towers on the way to Paiju. Spend a day here acclimatizing before the glacier.',
  },
  {
    name: 'Khoburtse', metres: 3800, day: 'Day 8', x: 576, y: 222, approach: 'C499 245 505 207 551 219 Q566 222',
    photo: '/media/walking-on-baltoro-karakoram-0794aa3eb1.webp', alt: 'Snow-covered mountains above the Baltoro Glacier',
    text: 'Step onto the Baltoro Glacier and follow the rock and ice to Khoburtse camp at 3,800 m.',
  },
  {
    name: 'Urdukas', metres: 4050, day: 'Day 9', x: 700, y: 199, approach: 'C630 227 635 196 676 198 Q690 200',
    photo: '/media/walking-towards-urdukas-to-goro-ii-9a5f3971ba.webp', alt: 'Trekkers crossing rocky moraine near Urdukas',
    text: 'Cross ridges of rock left by the glacier to reach Urdukas at 4,050 m, with views across the Baltoro.',
  },
  {
    name: 'Goro II', metres: 4250, day: 'Day 10', x: 831, y: 219, approach: 'C753 184 767 233 811 221 Q820 219',
    photo: '/media/towards-goro-2-camp-1-1316440725.webp', alt: 'The approach to Goro II between pinnacles of ice',
    text: 'Walk among ice pinnacles towards Goro II at 4,250 m. Look out for Masherbrum and Gasherbrum IV.',
  },
  {
    name: 'Concordia', metres: 4600, day: 'Day 11', x: 964, y: 201, approach: 'C894 220 880 185 944 198 Q955 200',
    photo: '/media/concordia-camp-k2-base-camp-trek-1306e5ab04.webp', alt: 'Tents on the snow at Concordia',
    text: 'Arrive at Concordia at 4,600 m. From camp you can see both K2 and Broad Peak above the glaciers.',
  },
  {
    name: 'K2 Base Camp', metres: 5100, day: 'Day 12', x: 1110, y: 187, approach: 'C1044 209 1040 173 1090 184 Q1101 186',
    photo: '/media/k2-base-camp-karakoram-range-9aef96ced4.webp', alt: 'Orange tents below the slopes of K2 at base camp',
    text: 'Hike to K2 Base Camp at 5,100 m, then return to Concordia for the night before the trek back.',
  },
]

const segments = stops.slice(1).map((to, i) => {
  const from = stops[i]
  return `M${from.x} ${from.y} ${to.approach} ${to.x} ${to.y}`
})
const trail = segments.join(' ')

// One interval per stop. The chart measures altitude, not walking distance or cumulative ascent.
const floor = 2000
const range = 3400
const profile = stops.map((stop, i) => `${i + 0.5},${range + floor - stop.metres}`).join(' ')
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function AltitudeProfile({ index, select, onKeyDown }: {
  index: number
  select: (index: number) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}) {
  const [feet, setFeet] = useState(false)
  const height = (metres: number) => feet ? `${number.format(metres / 0.3048)} ft` : `${number.format(metres)} m`
  const current = stops[index]

  return (
    <section className="altitude" aria-labelledby="altitude-title" id="altitude">
      <div className="altitude-head">
        <div>
          <h3 id="altitude-title">Altitude profile</h3>
          <p aria-live="polite" aria-atomic="true">{current.name} · <strong>{height(current.metres)}</strong></p>
        </div>
        <div className="altitude-units" role="group" aria-label="Altitude units">
          <button type="button" aria-label="Metres" aria-pressed={!feet} onClick={() => setFeet(false)}>m</button>
          <button type="button" aria-label="Feet" aria-pressed={feet} onClick={() => setFeet(true)}>ft</button>
        </div>
      </div>
      <div className="altitude-plot" role="group" aria-label="Altitude by stop" onKeyDown={onKeyDown}>
        <svg aria-hidden="true" viewBox={`0 0 ${stops.length} ${range}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="profile-shade" x2="0" y2="1">
              <stop stopColor="#ff964b" stopOpacity=".36" />
              <stop offset="1" stopColor="#ff964b" stopOpacity=".025" />
            </linearGradient>
          </defs>
          <polygon fill="url(#profile-shade)" points={`0.5,${range} ${profile} ${stops.length - 0.5},${range}`} />
          <polyline points={profile} stroke="#ffa760" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        {stops.map((stop, i) => (
          <button key={stop.name} type="button" aria-label={`${stop.name}, ${height(stop.metres)}, ${stop.day}`}
            aria-pressed={index === i} aria-controls="trail-details" onClick={() => select(i)}>
            <span className="altitude-point" style={{ bottom: `${(stop.metres - floor) / range * 100}%` }}>
              <span>{height(stop.metres)}</span>
            </span>
            <span className="altitude-name">{stop.name}</span>
          </button>
        ))}
      </div>
      <small>Approximate height above sea level at each stop. Stops are evenly spaced.</small>
    </section>
  )
}

export function TrekRoute() {
  const [index, setIndex] = useState(0)
  const viewport = useRef<HTMLDivElement>(null)
  const current = stops[index]

  useEffect(() => {
    const panel = viewport.current
    if (!panel) return
    const center = () => panel.scrollTo({ left: panel.scrollWidth * current.x / 1200 - panel.clientWidth / 2 })
    const observer = new ResizeObserver(center)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [current])

  function move(step: number) {
    setIndex(i => (i + step + stops.length) % stops.length)
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!offset) return
    event.preventDefault()
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const next = (buttons.indexOf(event.target as HTMLButtonElement) + offset + stops.length) % stops.length
    buttons[next].focus({ preventScroll: true })
    setIndex(next)
  }

  return (
    <div className="trail-guide">
      <div className="trail-viewport" ref={viewport}>
        <div className="trail-map" role="group" aria-label="Select a stop on the illustrated route, not to scale"
          onKeyDown={navigate}>
          <PhotoImage src="/media/skardu-to-k2-panorama.webp" alt="Illustration of the Skardu valley rising to the Baltoro Glacier and K2" />
          <svg aria-hidden="true" viewBox="0 0 1200 400" fill="none" strokeLinecap="round">
            <path d={trail} stroke="#fffaf1" strokeWidth="7" />
            <path d={trail} stroke="#e85b08" strokeWidth="3.6" strokeDasharray="9 8" />
            {segments.map((d, i) => (
              <path key={d} d={d} pathLength="1" stroke="#e85b08" strokeWidth="4" strokeDasharray="1"
                strokeDashoffset={i < index ? 0 : 1} />
            ))}
          </svg>
          {stops.map((stop, i) => (
            <button key={stop.name} type="button" className="trail-stop"
              style={{ left: `${stop.x / 12}%`, top: `${stop.y / 4}%` }}
              onClick={() => setIndex(i)} aria-pressed={index === i} aria-controls="trail-details">
              <span>{stop.name}</span>
              {i === stops.length - 1 && <svg aria-hidden="true" viewBox="0 0 28 29">
                <path d="M3 27V2" stroke="#102530" strokeWidth="2.5" />
                <path d="M4 2L26 9 4 16Z" fill="#ef6810" stroke="#9b431a" />
              </svg>}
            </button>
          ))}
        </div>
      </div>
      <div className="trail-bar">
        <div id="trail-details" aria-live="polite" aria-atomic="true">
          <PhotoImage key={current.photo} src={current.photo} alt={current.alt} />
          <div className="trail-location">
            <span>{current.day}</span>
            <h3>{current.name}</h3>
          </div>
          <p>{current.text}</p>
        </div>
        <div className="trail-controls">
          <span aria-hidden="true"><b>{String(index + 1).padStart(2, '0')}</b> / {String(stops.length).padStart(2, '0')}</span>
          <button type="button" aria-label="Previous stop" onClick={() => move(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12H3m8-8-8 8 8 8" /></svg>
          </button>
          <button type="button" aria-label="Next stop" onClick={() => move(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18m-8-8 8 8-8 8" /></svg>
          </button>
        </div>
      </div>
      <AltitudeProfile index={index} select={setIndex} onKeyDown={navigate} />
    </div>
  )
}
