import type { AboutPage, BlogPosting, BreadcrumbList, ContactPage, FAQPage, HowTo, ItemList, Product, Service, TouristTrip, TravelAgency, WebSite, WithContext } from 'schema-dts'
import { brand, email, facebook, hero, instagram, maps, office, telephone } from './contact'
import { origin, site, type FAQ, type Guide, type Tour } from './site'

const context = 'https://schema.org' as const
const organizationId = `${origin}/#organization`

export const organization = {
  '@context': context,
  '@type': 'TravelAgency',
  '@id': organizationId,
  name: brand,
  alternateName: 'K2 Trekking and Expedition',
  url: `${origin}/`,
  telephone,
  email,
  logo: site.logo ? origin + site.logo : undefined,
  image: origin + hero,
  hasMap: maps,
  sameAs: [facebook, instagram],
  areaServed: { '@type': 'Country', name: office.country },
  founder: { '@type': 'Person', name: 'Ali Abbas', url: `${origin}/about-us/#our-story` },
  contactPoint: { '@type': 'ContactPoint', contactType: 'Trip enquiries', telephone, email, url: `${origin}/contact-us/` },
  address: {
    '@type': 'PostalAddress',
    streetAddress: office.street,
    addressLocality: office.city,
    postalCode: office.postalCode,
    addressRegion: office.region,
    addressCountry: 'PK',
  },
  geo: { '@type': 'GeoCoordinates', latitude: office.latitude, longitude: office.longitude },
  description: site.homepage.description,
} satisfies WithContext<TravelAgency>

export const website: WithContext<WebSite> = {
  '@context': context,
  '@type': 'WebSite',
  '@id': `${origin}/#website`,
  name: brand,
  url: `${origin}/`,
  inLanguage: 'en',
  publisher: {
    '@type': 'Organization', '@id': organizationId, name: brand,
    url: organization.url, logo: organization.logo, sameAs: organization.sameAs,
  },
}

export function agencyPageSnippet(path: '/about-us/' | '/contact-us/', title: string, description: string): WithContext<AboutPage | ContactPage> {
  return {
    '@context': context,
    '@type': path === '/about-us/' ? 'AboutPage' : 'ContactPage',
    url: origin + path,
    name: title,
    description,
    mainEntity: { '@id': organizationId },
    isPartOf: { '@id': `${origin}/#website` },
  }
}

export function listSnippet(title: string, items: readonly { path: string; label: string }[]): WithContext<ItemList> {
  return {
    '@context': context,
    '@type': 'ItemList',
    name: title,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      url: origin + item.path,
    })),
  }
}

export function tourSnippet(tour: Tour, description = tour.description): WithContext<TouristTrip> {
  const url = origin + tour.path
  return {
    '@context': context,
    '@type': 'TouristTrip',
    '@id': `${url}#trip`,
    name: tour.title,
    url,
    mainEntityOfPage: url,
    description,
    image: origin + (tour.cover || tour.image || hero),
    provider: { '@id': organizationId },
    touristType: tour.category,
    offers: tour.confirmedPerPerson || tour.confirmedSeasonalRates ? { '@id': `${url}#offer` } : undefined,
  }
}

export function packageSnippet(tour: Tour, description = tour.description): WithContext<Product> | undefined {
  if (!tour.confirmedPerPerson && !tour.confirmedSeasonalRates) return
  const url = origin + tour.path
  const rates = (tour.confirmedSeasonalRates ? tour.departures : [tour]).map(({ price }) => {
    const amount = Number(price.replace(/^US\$/, '').replaceAll(',', ''))
    if (!Number.isFinite(amount) || amount <= 0) throw new Error(`Invalid confirmed USD rate for ${tour.path}`)
    return amount
  })
  if (!rates.length || (tour.confirmedPerPerson && tour.confirmedSeasonalRates)) {
    throw new Error(`Inconsistent pricing for ${tour.path}`)
  }
  return {
    '@context': context,
    '@type': 'Product',
    '@id': `${url}#package`,
    name: tour.title,
    url,
    description,
    image: origin + (tour.cover || tour.image || hero),
    brand: { '@type': 'Brand', name: brand },
    offers: {
      '@id': `${url}#offer`,
      url: `${url}#departure`,
      seller: { '@id': organizationId },
      priceCurrency: 'USD',
      ...(tour.confirmedSeasonalRates ? {
        '@type': 'AggregateOffer' as const,
        lowPrice: Math.min(...rates),
        highPrice: Math.max(...rates),
        offerCount: rates.length,
        description: 'Rates vary by travel season.',
      } : {
        '@type': 'Offer' as const,
        price: rates[0],
        description: 'Standard rate per person',
      }),
    },
  }
}

export function articleSnippet(guide: Guide): WithContext<BlogPosting> {
  const url = origin + guide.path
  return {
    '@context': context,
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: guide.title,
    description: guide.description,
    image: origin + (guide.image || hero),
    url,
    mainEntityOfPage: url,
    datePublished: guide.date || undefined,
    dateModified: guide.modified || undefined,
    inLanguage: 'en',
    author: { '@type': 'Organization', '@id': organizationId, name: brand, url: organization.url },
    publisher: { '@id': organizationId },
  }
}

export function serviceSnippet(path: string, title: string, description: string): WithContext<Service> {
  return {
    '@context': context,
    '@type': 'Service',
    '@id': `${origin}${path}#service`,
    url: origin + path,
    name: title,
    serviceType: title,
    description,
    provider: { '@id': organizationId },
    areaServed: { '@type': 'Country', name: office.country },
  }
}

export function howToSnippet(name: string, steps: string[]): WithContext<HowTo> {
  return {
    '@context': context,
    '@type': 'HowTo',
    name,
    step: steps.map((text, index) => ({ '@type': 'HowToStep', position: index + 1, text })),
  }
}

export function questionText(question: string) {
  return question.replace(/^(?:Q\d+:|\d+\.)\s*/i, '')
}

export function answerHtml(answer: string) {
  return answer.replace(/(<p[^>]*>)A\d+:\s*/i, '$1')
}

export function faqSnippet(items: FAQ[]): WithContext<FAQPage> {
  return {
    '@context': context,
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question', name: questionText(question),
      acceptedAnswer: { '@type': 'Answer', text: answerHtml(answer) },
    })),
  }
}

export type Crumb = { title: string; path: string }

export function breadcrumbSnippet(crumbs: Crumb[]): WithContext<BreadcrumbList> {
  return {
    '@context': context,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(({ title, path }, i) => ({
      '@type': 'ListItem', position: i + 1, name: title, item: origin + path,
    })),
  }
}
