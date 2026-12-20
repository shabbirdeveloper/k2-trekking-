import inventory from '../content/mountains.json'

export const mountainRoot = '/blogs/mountains/'
export const mountainTitle = 'Mountains of Gilgit-Baltistan'
export const edition = '2026-12-20'
export const pageSize = 12
export const peaks = inventory.filter(p => p.status === 'published')
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
  .map(p => ({ ...p, trips: p.trips as string[], path: mountainRoot + p.slug + '/' }))
export type Peak = typeof peaks[number]
export type PeakPhoto = Peak['photo']
export const peakByPath = new Map(peaks.map(p => [p.path, p]))
export const pages = Array.from({ length: Math.ceil(peaks.length / pageSize) }, (_, index) =>
  index ? mountainRoot + 'page/' + (index + 1) + '/' : mountainRoot)
export const mountainPaths = [...pages, ...peakByPath.keys()]

export const cards = peaks.map(({ path, name, height, range, aliases, valley, detail, photo }) => {
  const { asset, widths, alt, height: pixels, source, credit, license, licenseUrl } = photo
  return { path, name, height, range, aliases, valley, detail,
    photo: { asset, widths, alt, height: pixels, source, credit, license, licenseUrl } }
})
export type PeakCard = typeof cards[number]

export function editionFor(path: string) {
  return peakByPath.get(path)?.revised ??
    (pages.includes(path) || path === '/blogs/' || peaks.some(p =>
      p.trips.includes(path) || p.regionalTrip === path || p.guides.includes(path)) ? edition : undefined)
}
