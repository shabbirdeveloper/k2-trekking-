import type { Metadata } from 'next'
import published from '../content/generated-blog-posts.json'
import imported from '../content/site.json'
import searchMetadata from '../content/search-metadata.json'
import { brand, hero } from './contact'
import { mountainPaths, peakByPath } from './mountains'

export type Photo = { src: string; alt: string }
export type FAQ = { question: string; answer: string }
export type Tour = {
  path: string
  title: string
  seoTitle: string
  description: string
  modified: string
  image: string
  cover: string
  category: string
  price: string
  confirmedPerPerson?: boolean
  confirmedSeasonalRates?: boolean
  duration: string
  gallery: Photo[]
  overview: string
  highlights: string
  included: string
  excluded: string
  departures: { start: string; end: string; price: string; availability: string }[]
  itinerary: { title: string; altitude: string; location: string; html: string }[]
  faq: FAQ[]
}
export type Guide = {
  path: string
  title: string
  seoTitle: string
  description: string
  date: string
  modified: string
  image: string
  content: string
  toc: { id: string; title: string }[]
}
export type CardTour = Pick<Tour, 'path' | 'title' | 'description' | 'category' | 'price' | 'duration' | 'image'>

export const site = imported
export const origin = 'https://www.k2trekkingandexpedition.com'
export const noIndex = process.env.K2_NOINDEX === '1'
export { hero }
export const tours: Tour[] = site.tours
type SearchCopy = { title?: string; description?: string; heading?: string; modified?: string }
const metadataByPath: Readonly<Partial<Record<string, SearchCopy>>> = searchMetadata
export const guides: Guide[] = [...published as Guide[], ...site.guides].map(guide => {
  const copy = metadataByPath[guide.path]
  return {
    ...guide,
    title: copy?.heading ?? guide.title,
    description: copy?.description ?? guide.description,
    modified: copy?.modified && Date.parse(copy.modified) > Date.parse(guide.modified || guide.date)
      ? copy.modified
      : guide.modified,
  }
})
export const toursByPath = new Map(tours.map(tour => [tour.path, tour]))
export const guidesByPath = new Map(guides.map(guide => [guide.path, guide]))
export const featured = site.homepage.featured.flatMap(path => {
  const tour = toursByPath.get(path)
  return tour ? [tour] : []
})
export const catalog = [...new Set([...site.homepage.featured, ...site.homepage.featuredMore, ...toursByPath.keys()])]
  .flatMap(path => {
    const tour = toursByPath.get(path)
    return tour ? [tour] : []
  })
export const tourOptions = catalog.map(({ title }) => title)
const buildDate = new Date()
const displayMonth = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
export const travelMonths = Array.from({ length: 25 }, (_, i) => displayMonth.format(
  new Date(Date.UTC(buildDate.getUTCFullYear(), buildDate.getUTCMonth() + i, 1)),
))
export const corePaths = ['/booking-policy/', '/tour/', '/blogs/', '/gallery/', '/contact-us/', '/about-us/']
export const archivedPaths = [
  ...new Set([...site.archivePaths, '/tour-type/trekking/', '/tour-type/expedition/', '/tour-type/tour/', '/category/tours/']),
]
export const allPaths = ['/', ...new Set([...corePaths, ...archivedPaths, ...toursByPath.keys(), ...guidesByPath.keys(), ...mountainPaths])]
export const legacyGuideArchive = '/category/tours/'

export function meta(path: string, fallbackTitle: string, fallbackDescription: string, image = hero): Metadata {
  const { title = fallbackTitle, description = fallbackDescription } = metadataByPath[path] ?? {}
  const legacy = path === legacyGuideArchive
  const canonical = new URL(legacy ? '/blogs/' : path, origin)
  const guide = guidesByPath.get(path)
  const peak = peakByPath.get(path)
  const shareImage = {
    url: new URL(`/social/${image.split('/').pop()?.replace(/\.webp$/, '.jpg')}`, origin),
    width: 1200,
    height: 630,
    alt: image === hero ? 'Karakoram mountains in Pakistan' : title,
  }
  return {
    title, description,
    alternates: { canonical: canonical.href },
    robots: { index: !noIndex && !legacy, follow: !noIndex },
    openGraph: {
      title, description, siteName: brand, url: canonical, images: [shareImage], locale: 'en_US',
      ...(guide || peak ? { type: 'article', publishedTime: guide?.date || undefined, modifiedTime: peak?.revised || guide?.modified || undefined } : { type: 'website' }),
    },
    twitter: { card: 'summary_large_image', title, description, images: [shareImage] },
  }
}

export const formatDate = (value: string) => value && Number.isFinite(Date.parse(value))
  ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value))
  : ''
