import { noIndex, origin } from '../../lib/site'

export const dynamic = 'force-static'

export function GET() {
  const entries = noIndex ? '' : `<sitemap><loc>${origin}/sitemap.xml</loc></sitemap><sitemap><loc>${origin}/local-sitemap.xml</loc></sitemap>`
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</sitemapindex>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
