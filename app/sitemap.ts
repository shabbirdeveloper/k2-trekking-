import type { MetadataRoute } from 'next'
import { editionFor } from '../lib/mountains'
import { allPaths, guides, guidesByPath, legacyGuideArchive, noIndex, origin, tours, toursByPath } from '../lib/site'

export const dynamic = 'force-static'

function latestDate(values: string[]) {
  return values.map(Date.parse).filter(Number.isFinite).sort((left, right) => right - left)[0]
}

export default function sitemap(): MetadataRoute.Sitemap {
  if (noIndex) return []
  const collectionDates: Record<string, number> = {
    '/': Date.parse('2026-12-15'),
    '/blogs/': latestDate(guides.map(guide => guide.modified || guide.date)),
    '/tour/': latestDate(tours.map(tour => tour.modified)),
    '/tour-type/trekking/': latestDate(tours.filter(tour => tour.category === 'Treks').map(tour => tour.modified)),
    '/tour-type/expedition/': latestDate(tours.filter(tour => tour.category === 'Expeditions').map(tour => tour.modified)),
    '/tour-type/tour/': latestDate(tours.filter(tour => tour.category === 'Tours').map(tour => tour.modified)),
  }
  return allPaths.filter(path => path !== legacyGuideArchive).map(path => {
    const tour = toursByPath.get(path)
    const guide = guidesByPath.get(path)
    const modified = tour?.modified || guide?.modified || guide?.date
    const timestamp = Math.max(collectionDates[path] || 0, latestDate([modified ?? '', editionFor(path) ?? '']) || 0)
    return {
      url: origin + path,
      lastModified: timestamp > 0 ? new Date(timestamp) : undefined,
    }
  })
}
