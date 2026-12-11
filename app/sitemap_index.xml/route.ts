import { origin } from '../../lib/site'

export const dynamic = 'force-static'

export function GET() {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${origin}/sitemap.xml</loc></sitemap><sitemap><loc>${origin}/local-sitemap.xml</loc></sitemap></sitemapindex>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
