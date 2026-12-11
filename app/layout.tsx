import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import '@fontsource-variable/montserrat/wght.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-400-italic.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './site.css'
import { site, origin, organization } from '../lib/site'
import { brand, email, location, maps, phoneLabel, telephone, whatsapp } from '../lib/contact'
import { Schema } from '../components/ui'

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  applicationName: brand,
  icons: site.logo ? { icon: site.logo } : undefined,
}

const nav = [
  ['Home', '/'],
  ['Destinations', '/tour/'],
  ['Treks', '/tour-type/trekking/'],
  ['Expeditions', '/tour-type/expedition/'],
  ['About', '/about-us/'],
  ['Contact', '/contact-us/'],
  ['Gallery', '/gallery/'],
]

function Brand() {
  return (
    <Link href="/" className="brand" aria-label={`${brand} home`}>
      {site.logo && <img src={site.logo} alt="" width="53" height="45" />}
      <span><strong>K2 Trekking & Expedition</strong><small>Skardu, Pakistan</small></span>
    </Link>
  )
}

function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([text, href]) => <Link href={href} key={href}>{text}</Link>)}
        </nav>
        <Link className="host-link" href="/about-us/">Host of Karakoram</Link>
        <details className="mobile-nav">
          <summary aria-label="Open navigation"><span aria-hidden="true">☰</span></summary>
          <nav aria-label="Mobile navigation">
            {nav.map(([text, href]) => <a href={href} key={href}>{text}</a>)}
            <a href="/blogs/">Travel guides</a>
          </nav>
        </details>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-about"><Brand /><p>Guided treks, mountaineering expeditions and cultural tours from our local team in Skardu.</p></div>
        <div><h2>Explore</h2><Link href="/tour-type/trekking/">Treks</Link><Link href="/tour-type/expedition/">Expeditions</Link><Link href="/tour/">All destinations</Link><Link href="/blogs/">Travel guides</Link><Link href="/gallery/">Gallery</Link></div>
        <div><h2>Get in touch</h2><a href={`tel:${telephone}`}>{phoneLabel}</a><a href={`mailto:${email}`}>{email}</a><a href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp</a><a href={maps} target="_blank" rel="noreferrer">{location}</a></div>
      </div>
      <div className="wrap footer-foot"><span>© {new Date().getUTCFullYear()} {brand}</span><Link href="/about-us/">About us</Link><Link href="/contact-us/">Contact</Link></div>
    </footer>
  )
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <a className="whatsapp-float" href={whatsapp} aria-label="Chat with K2 Trekking & Expedition on WhatsApp" target="_blank" rel="noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
        <Schema value={organization} />
      </body>
    </html>
  )
}
