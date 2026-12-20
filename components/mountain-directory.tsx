'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { PeakCard } from '../lib/mountains'
import { Credit, MountainPhoto } from './mountain-photo'

const normalize = (s: string) => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')
const bands = ['Below 6,000 m', '6,000–6,999 m', '7,000–7,999 m', '8,000 m and above']
const band = (height: number) => bands[Math.max(0, Math.min(3, Math.floor(height / 1000) - 5))]
const defaults = { search: '', range: '', valley: '', elevation: '', sort: 'Name A–Z' }

export function MountainDirectory({ items, pages, page, size }: {
  items: PeakCard[]; pages: string[]; page: number; size: number
}) {
  const [filters, setFilters] = useState(defaults)
  const { search, range, valley, elevation, sort } = filters
  const query = normalize(search)
  const active = !!(query || range || valley || elevation || sort !== defaults.sort)
  const filtered = items.filter(p => (!query || [p.name, ...p.aliases].some(n => normalize(n).includes(query)))
    && (!range || p.range === range) && (!valley || p.valley === valley) && (!elevation || band(p.height) === elevation))
  if (sort === 'Name Z–A') filtered.reverse()
  if (sort === 'Highest first') filtered.sort((a,b) => b.height - a.height)
  if (sort === 'Lowest first') filtered.sort((a,b) => a.height - b.height)
  const start = page * size
  const visible = active ? filtered : items.slice(start, start + size)
  const options = {
    range: ['All ranges', ...new Set(items.map(p => p.range).sort())],
    valley: ['All valleys', ...new Set(items.map(p => p.valley).sort())],
    elevation: ['All elevations', ...bands.filter(b => items.some(p => band(p.height) === b))],
    sort: [defaults.sort, 'Name Z–A', 'Highest first', 'Lowest first'],
  }
  return <section className="wrap mt-directory" aria-label="Mountain directory">
    <div role="search" aria-label="Find mountains" className="mt-filters">
      <label>Peak name or alias<input type="search" placeholder="Try Golden Peak" value={search}
        onChange={e => setFilters({ ...filters, search: e.target.value })} /></label>
      <button type="button" onClick={() => setFilters(defaults)}>Reset</button>
      {(Object.keys(options) as (keyof typeof options)[]).map(key =>
        <label key={key}>{key[0].toUpperCase() + key.slice(1)}
          <select value={filters[key]} onChange={e => setFilters({ ...filters, [key]: e.target.value })}>
            {options[key].map((option,i) => <option value={!i && key !== 'sort' ? '' : option} key={option}>{option}</option>)}
          </select>
        </label>)}
    </div>
    <div className="mt-count" role="status">
      {active ? filtered.length + ' of ' + items.length : (start+1) + '–' + (start+visible.length) + ' of ' + items.length} mountains
    </div>
    {!visible.length && <p>No mountains match. Try a shorter name or reset the filters.</p>}
    <div className="mt-grid" id="mountains">
      {visible.map(p => <article className="mt-card" key={p.path}>
        <MountainPhoto photo={p.photo} compact />
        <div>
          <p className="mt-label">{p.range} · {p.height.toLocaleString('en-US')} m</p>
          <h2><Link prefetch={false} href={p.path} aria-label={'Explore ' + p.name}>{p.name}<span aria-hidden="true"> ↗</span></Link></h2>
          <p>{p.detail}</p>
          <Credit photo={p.photo} />
        </div>
      </article>)}
    </div>
    {!active && <nav className="mt-pages" aria-label="Mountain pages">
      {pages.map((url,i) => <Link key={url} href={url} prefetch={false} aria-current={i === page ? 'page' : undefined}
        aria-label={'Mountain page ' + (i+1)}>{i+1}</Link>)}
    </nav>}
  </section>
}
