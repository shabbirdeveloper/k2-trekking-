import type { Metadata } from 'next'
import localFont from 'next/font/local'
import Link from 'next/link'
import type { ReactNode } from 'react'
import './site.css'
import { PublicOnly } from '../components/public-only'
import { noIndex, origin, site } from '../lib/site'
import { organization } from '../lib/structured-data'
import { brand, email, facebook, instagram, location, maps, phoneLabel, telephone, whatsapp } from '../lib/contact'
import { EmailIcon, LocationIcon, PhoneIcon } from '../components/contact-icons'
import { JsonLd } from '../components/json-ld'
import { MobileTripBar, SiteNavigation } from '../components/site-navigation'
import { Arrow, PhotoImage } from '../components/ui'

const montserrat = localFont({
  src: '../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-montserrat',
  display: 'swap',
})

const poppins = localFont({
  src: [
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2', weight: '400' },
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2', weight: '500' },
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2', weight: '600' },
    { path: '../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-poppins',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  applicationName: brand,
  icons: site.logo ? { icon: site.logo } : undefined,
}

function Brand() {
  return (
    <Link href="/" className="brand" aria-label={`${brand} home`}>
      {site.logo ? <PhotoImage src={site.logo} alt={brand} /> : (
        <span><strong>{brand}</strong><small>Skardu, Pakistan</small></span>
      )}
    </Link>
  )
}

function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <SiteNavigation />
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <PhotoImage className="backdrop" src="/media/broad-peak-base-camp-ab9cdc50c9.webp" aria-hidden />
      <div className="wrap footer-inner">
        <div className="footer-about">
          <Brand />
          <p>Guided treks, mountaineering expeditions and cultural tours from our local team in Skardu.</p>
          <div className="footer-social">
            <a className="button button-orange" href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp <Arrow /></a>
            <a className="footer-icon" href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.5" cy="6.6" r="1.15" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a className="footer-icon" href={facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path fill="currentColor" stroke="none" d="M14.1 22v-9h3.1l.5-3.6h-3.6V7.1c0-1.1.3-1.8 1.9-1.8h1.9V2.2a25 25 0 0 0-2.8-.2c-3 0-5 1.8-5 5.1v2.3h-3.3V13h3.3v9Z" />
              </svg>
            </a>
          </div>
        </div>
        <nav aria-label="Explore trips">
          <h2>Explore</h2>
          <Link href="/tour-type/trekking/">Treks</Link>
          <Link href="/tour-type/expedition/">Expeditions</Link>
          <Link href="/tour-type/tour/">Cultural tours</Link>
          <Link href="/tour/">All destinations</Link>
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <Link href="/about-us/">About us</Link>
          <Link href="/blogs/">Blog</Link>
          <Link href="/booking-policy/">Booking &amp; refund policy</Link>
          <Link href="/gallery/">Gallery</Link>
          <Link href="/contact-us/">Contact us</Link>
        </nav>
        <div className="footer-office">
          <h2>Skardu office</h2>
          <address>
            <a href={`tel:${telephone}`}><PhoneIcon />{phoneLabel}</a>
            <a href={`mailto:${email}`}><EmailIcon />{email}</a>
            <a href={maps} target="_blank" rel="noreferrer"><LocationIcon />{location}</a>
          </address>
        </div>
      </div>
      <div className="wrap footer-foot">
        <small>© {new Date().getUTCFullYear()} {brand}</small>
        <a href="#main">Back to top
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7" /></svg>
        </a>
      </div>
    </footer>
  )
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${poppins.variable}`}>
      <head>
        {!noIndex && <PublicOnly>
          <script src="https://analytics.ahrefs.com/analytics.js" data-key="/5rarPw9sNUtKQHwAsIDbA" async />
        </PublicOnly>}
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <PublicOnly><Header /><MobileTripBar /></PublicOnly>
        <main id="main">
          {children}
          <PublicOnly><div className="whatsapp-dock">
            <a className="whatsapp-float" href={whatsapp} aria-label="Chat with K2 Trekking & Expedition on WhatsApp" target="_blank" rel="noreferrer">
              <svg className="whatsapp-symbol" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4.1 17.2a9.6 9.6 0 1 1 3.1 3L2 22l2.1-4.8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M8.1 6.9c.3-.3.6-.4 1-.4h.5c.3 0 .5.2.6.5l1.1 2.5c.1.3 0 .5-.2.8l-.9 1.1c.9 1.6 1.9 2.6 3.6 3.3l1.1-1.3c.2-.2.5-.3.8-.1l2.3 1.1c.3.1.4.3.4.6 0 .9-.5 1.9-1.3 2.3-1 .6-2 .6-3.4.1a12.5 12.5 0 0 1-6.6-6.2c-.7-1.8-.2-3.2 1-4.3Z" />
              </svg>
              <span className="whatsapp-label">WhatsApp <Arrow /></span>
            </a>
          </div></PublicOnly>
        </main>
        <PublicOnly><Footer /><JsonLd value={organization} /></PublicOnly>
      </body>
    </html>
  )
}
