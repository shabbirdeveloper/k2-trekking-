import type { MetadataRoute } from 'next'
import { noIndex, origin } from '../lib/site'

export const dynamic = 'force-static'

const privatePaths = ['/api', '/admin', '/dashboard', '/auth', '/login', '/signup', '/wp-admin', '/wp-login.php']
const publicCrawlers = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended']

export default function robots(): MetadataRoute.Robots {
  return noIndex
    ? { rules: { userAgent: '*', disallow: '/' } }
    : {
      rules: ['*', ...publicCrawlers].map(userAgent => ({ userAgent, allow: '/', disallow: privatePaths })),
      sitemap: origin + '/sitemap_index.xml',
    }
}
