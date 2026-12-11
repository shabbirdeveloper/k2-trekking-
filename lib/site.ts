import type { Metadata } from 'next'
import imported from '../content/site.json'
import { brand, email, hero, location, maps, telephone } from './contact'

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
export const origin = 'https://k2trekkingandexpedition.com'
export const noIndex = process.env.K2_NOINDEX === '1'
export { hero }
export const tours: Tour[] = site.tours
export const guides: Guide[] = site.guides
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
export const corePaths = ['/tour/', '/blogs/', '/gallery/', '/contact-us/', '/about-us/']
export const archivedPaths = [
  ...new Set([...site.archivePaths, '/tour-type/trekking/', '/tour-type/expedition/', '/tour-type/tour/', '/category/tours/']),
]
export const allPaths = ['/', ...new Set([...corePaths, ...archivedPaths, ...toursByPath.keys(), ...guidesByPath.keys()])]

export function meta(path: string, title: string, description: string, image = hero): Metadata {
  return {
    title, description,
    alternates: { canonical: new URL(path, origin) },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { title, description, siteName: brand, url: new URL(path, origin), images: [image], locale: 'en_US' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export const organization = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  '@id': origin + '/#organization',
  name: brand,
  alternateName: 'K2 Trekking and Expedition',
  url: origin + '/',
  telephone,
  email,
  logo: site.logo ? origin + site.logo : undefined,
  image: origin + hero,
  hasMap: maps,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Shop No. 3, Thasang Market, Hussaini Chowk',
    addressLocality: 'Skardu',
    postalCode: '16100',
    addressRegion: 'Gilgit-Baltistan',
    addressCountry: 'PK',
  },
  description: site.homepage.description,
}

export const tourSnippet = (tour: Tour) => ({
  '@context': 'https://schema.org',
  '@type': 'TouristTrip',
  '@id': origin + tour.path + '#trip',
  name: tour.title,
  url: origin + tour.path,
  mainEntityOfPage: origin + tour.path,
  description: tour.description,
  image: origin + (tour.image || hero),
  provider: { '@id': organization['@id'] },
  touristType: tour.category,
})

export function faqSnippet(items: FAQ[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question', name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

export const formatDate = (value: string) => value && Number.isFinite(Date.parse(value))
  ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value))
  : ''
export const office = { location, telephone, email }
