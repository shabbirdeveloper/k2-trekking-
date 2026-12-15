import assert from 'node:assert/strict'
import test from 'node:test'
import site from '../content/site.json' with { type: 'json' }
import schedule from '../content/confirmed-departures.json' with { type: 'json' }
import { comparisonRoute } from '../content/trip-comparison.ts'
import { confirmedDates, departureMonths, effort, levels, matches, monthChoices } from '../lib/trip-search.ts'

const path = '/tour/k2-base-camp-trek/'
const trips = site.tours.map(tour => ({ ...tour, level: effort(tour) }))
const k2 = trips.find(t => t.path === path)

test('comparison routes are available and distinguish trek heights from summit objectives', () => {
  for (const trip of trips) assert.notEqual(comparisonRoute(trip.path).route, 'Ask a guide', trip.path)
  assert.equal(comparisonRoute(path).metres, 5100)
  assert.equal(comparisonRoute('/tour/k2-base-camp-trek-and-gondogoro-la-trek/').metres, 5585)
  assert.equal(comparisonRoute('/tour/k2-expedition-pakistan/').metres, 8611)
  assert.equal(comparisonRoute('/tour/nanga-parbat-base-camp-trek/').metres, undefined)
})

test('each trip has a difficulty and a usable price and duration', () => {
  for (const trip of trips) {
    assert.ok(levels.includes(trip.level), trip.path)
    assert.ok(matches(trip, { budget: '20000', duration: '60', difficulty: trip.level }), trip.path)
  }
})

test('preferences combine and respect upper limits for prices and day ranges', () => {
  const preferences = { budget: '700', duration: '7', difficulty: 'Moderate' }
  assert.deepEqual(trips.filter(t => matches(t, preferences)).map(t => t.path),
    ['/tour/kutwal-lake-trek-haramosh-valley-07-days/'])
  assert.equal(trips.some(t => matches(t, { ...preferences, difficulty: 'Expedition' })), false)
  const range = { price: '4,250 USD', duration: '28 to 40 days', level: 'Expedition' }
  assert.equal(matches(range, { duration: '30' }), false)
  assert.equal(matches(range, { duration: '40', budget: '4250' }), true)
  assert.equal(matches(range, { budget: '4249' }), false)
})

test('Hunza appears when the budget reaches the lowest seasonal rate', () => {
  const hunza = trips.find(t => t.path === '/tour/hunza-valley/')
  assert.equal(matches(hunza, { budget: '1149' }), false)
  assert.equal(matches(hunza, { budget: '1150' }), true)
  assert.equal(matches(hunza, { budget: '1500', duration: '5' }), false)
})

test('yearless itineraries supply seasonal context only', () => {
  assert.equal(departureMonths(k2.departures), 'June to September')
  assert.deepEqual(confirmedDates(k2.departures, '2026-12-14', path), [])
  const choices = monthChoices('2026-12-14')
  assert.deepEqual(choices[1], { id: '2027-01', name: 'January 2027' })
  assert.equal(choices.at(-1).id, '2028-12')
})

test('only fresh, unambiguous dates for this trip and month are listed', () => {
  const today = '2026-12-14'
  const row = { path, start: '2027-06-10', end: '2027-06-29', verifiedOn: today, validThrough: today, usd: 1, seats: 2 }
  const full = { ...row, start: '2027-07-10', end: '2027-07-29', seats: 0 }
  assert.deepEqual(confirmedDates([full, row], today, path), [row, full])
  assert.deepEqual(confirmedDates([full, row], today, path, '2027-07'), [full])
  assert.deepEqual(confirmedDates([row, { ...row, seats: 1 }], today, path), [])
  assert.deepEqual(confirmedDates([row], '', path), [])
  for (const change of [
    { path: '/other/' }, { verifiedOn: '2026-12-15' }, { validThrough: '2026-12-13' },
    { start: today }, { start: '10 June' }, { start: '2027-02-31' }, { end: '2027-06-09' },
    { seats: -1 }, { seats: 0.5 }, { usd: 0 }, { usd: '1' },
  ]) {
    assert.deepEqual(confirmedDates([{ ...row, ...change }], today, path), [], JSON.stringify(change))
  }
})

test('operator schedule contains unique, complete records for known packages', () => {
  const keys = new Set()
  for (const row of schedule) {
    const key = row.path + row.start
    assert.ok(trips.some(t => t.path === row.path), key)
    assert.ok(!keys.has(key), key)
    keys.add(key)
    assert.deepEqual(confirmedDates([row], row.verifiedOn, row.path), [row], key)
  }
})
