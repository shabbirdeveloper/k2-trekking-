import type { Tour } from './site'

// Indicative effort bands for browsing, not official climbing grades.
export const levels = ['Leisure', 'Moderate', 'Challenging', 'Advanced', 'Expedition'] as const
type Level = typeof levels[number]
const trekLevels: Record<string, Level> = {
  '/tour/kutwal-lake-trek-haramosh-valley-07-days/': 'Moderate',
  '/tour/nanga-parbat-base-camp-trek/': 'Challenging',
  '/tour/spantik-base-camp-trek/': 'Challenging',
  '/tour/thalay-la-trek/': 'Challenging',
  '/tour/k2-base-camp-trek/': 'Challenging',
  '/tour/barah-broq-moses-peak-trek-5800m/': 'Advanced',
  '/tour/k2-base-camp-trek-and-gondogoro-la-trek/': 'Advanced',
  '/tour/snow-lake-biafo-hispar-la-trek/': 'Advanced',
}

export function effort(tour: Tour) {
  if (tour.category === 'Tours') return 'Leisure'
  if (tour.category === 'Expeditions') return 'Expedition'
  return trekLevels[tour.path]
}

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Legacy departures have no year. Use them only for a summary of listed months.
export function departureMonths(rows: Tour['departures']) {
  const names = new Set(rows.map(row => row.start.trim().replace(/^\d{1,2}[\s-]+/, '')))
  const listed = months.filter(month => names.has(month))
  if (listed.length >= 3 && months.indexOf(listed.at(-1)!) - months.indexOf(listed[0]) === listed.length - 1) {
    return listed[0] + ' to ' + listed.at(-1)
  }
  return listed.join(', ')
}

export type Departure = {
  path: string
  start: string
  end: string
  usd: number
  seats: number
  verifiedOn: string
  validThrough: string
}

export function pakistanDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Karachi' }).format(new Date())
}

function validDay(day: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day))
    && new Date(day).toISOString().startsWith(day)
}

export function confirmedDates(rows: Departure[], today: string, path: string, month = '') {
  // The static export cannot guarantee freshness until the browser checks the current date.
  if (!validDay(today)) return []
  const dates = rows.filter(row =>
    row.path === path && [row.start, row.end, row.verifiedOn, row.validThrough].every(validDay)
    && row.start.startsWith(month)
    && row.verifiedOn <= today && today <= row.validThrough
    && row.start > today && row.end >= row.start
    && Number.isInteger(row.seats) && row.seats >= 0 && Number.isFinite(row.usd) && row.usd > 0
  ).sort((a, b) => a.start.localeCompare(b.start))
  // Conflicting seat counts or prices for the same departure require operator review.
  return dates.filter((row, i) => row.start !== dates[i - 1]?.start && row.start !== dates[i + 1]?.start)
}

export function monthChoices(today: string) {
  const [year, month] = today.split('-').map(Number)
  return Array.from({ length: 25 }, (_, offset) => {
    const index = month - 1 + offset
    return { id: (year + Math.floor(index / 12)) + '-' + String(index % 12 + 1).padStart(2, '0'),
      name: months[index % 12] + ' ' + (year + Math.floor(index / 12)) }
  })
}

export type Preferences = { budget: string; duration: string; difficulty: string }

type Match = { price: string; duration: string; level?: string }

export function matches(trip: Match, filters: Preferences) {
  // A seasonal tour qualifies if at least one published rate fits the budget.
  const price = Number(trip.price.split('–')[0].replace(/\s|USD|US\$|\$|,/gi, ''))
  const days = Math.max(...(trip.duration.match(/\d+/g) ?? []).map(Number))
  return (!filters.budget || (price > 0 && price <= Number(filters.budget)))
    && (!filters.duration || (days > 0 && days <= Number(filters.duration)))
    && (!filters.difficulty || filters.difficulty === trip.level)
}
