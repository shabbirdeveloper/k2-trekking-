import Link from 'next/link'

export const metadata = { title: 'Page not found | K2 Trekking & Expedition', robots: { index: false, follow: true } }

export default function NotFound() {
  return <section className="section wrap error-page">
    <h1>Page not found</h1>
    <p>Find your next trek or get in touch with our Skardu team.</p>
    <Link href="/tour/" className="button button-orange">Explore destinations</Link>
  </section>
}
