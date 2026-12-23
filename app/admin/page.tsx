import type { Metadata } from 'next'
import { guides, site, tours } from '../../lib/site'
import peaks from '../../content/mountains.json'
import Admin from './workspace'
import './admin.css'

export const metadata: Metadata = {
  title: 'Admin | K2 Trekking & Expedition',
  robots: { index: false, follow: false, noarchive: true },
}

export default function AdminPage() {
  const originals = new Set([...site.guides.map(g => g.path), '/blogs/nangma-valley/'])
  return <Admin logo={site.logo} peaks={peaks.filter(p => p.status === 'published').length}
    catalogue={tours.map(({path,title,cover}) => ({path,title,cover}))}
    articles={guides.filter(g => originals.has(g.path)).map(({title, path, image, date}) => ({title,path,image,date}))} />
}
