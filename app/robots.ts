import type { MetadataRoute } from 'next'
import { noIndex, origin } from '../lib/site'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return noIndex
    ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/' }, sitemap: origin + '/sitemap_index.xml' }
}
