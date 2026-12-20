'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { LocationIcon } from './contact-icons'

const links = [
  { text: 'Home', href: '/' },
  { text: 'Destinations', href: '/tour/', shortcut: <LocationIcon /> },
  {
    text: 'Treks', href: '/tour-type/trekking/',
    shortcut: <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 2v3m0 5v3m0 5v4M4 5h14l3 2.5-3 2.5H4zm16 8H6l-3 2.5L6 18h14z" />
    </svg>,
  },
  {
    text: 'Expeditions', href: '/tour-type/expedition/',
    shortcut: <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m1 19 6-11 3 5 5-9 8 15ZM7 19l3-6m2-3 3 2 2.5-3" />
    </svg>,
  },
  { text: 'About', href: '/about-us/' },
  { text: 'Contact', href: '/contact-us/' },
  { text: 'Gallery', href: '/gallery/' },
  {
    text: 'Blog', href: '/blogs/',
    shortcut: <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 6c-3-2-6-2.5-10-1.5v14c4-1 7-.5 10 1.5 3-2 6-2.5 10-1.5v-14C18 3.5 15 4 12 6Zm0 0v14" />
    </svg>,
  },
]

function useNavigationPath() {
  return usePathname().replace(/\/?$/, '/')
}

function currentLink(pathname: string, href: string) {
  if (pathname === href) return 'page'
  // New articles and the original /tours/ guides share the same blog index.
  if (href === '/blogs/' && (pathname.startsWith('/blogs/') || pathname.startsWith('/tours/'))) return 'location'
  return undefined
}

export function SiteNavigation() {
  const pathname = useNavigationPath()
  const mobileMenu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (mobileMenu.current) mobileMenu.current.open = false
  }, [pathname])

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const menu = mobileMenu.current
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false
      }
    }

    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  const navLinks = links.map(({ text, href }) => (
    <a href={href} key={href} aria-current={currentLink(pathname, href)}>{text}</a>
  ))

  return (
    <>
      <nav className="desktop-nav" aria-label="Main navigation">{navLinks}</nav>
      <a className="host-link" href="/about-us/">Host of Karakoram</a>
      <details className="mobile-nav" ref={mobileMenu} onKeyDown={event => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return
        event.preventDefault()
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }}>
        <summary aria-label="Navigation menu">
          <span className="menu-icon" aria-hidden="true"><span /><span /><span /></span>
        </summary>
        <nav aria-label="Mobile navigation">{navLinks}</nav>
      </details>
    </>
  )
}

export function MobileTripBar() {
  const pathname = useNavigationPath()
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 780px), (max-width: 960px) and (pointer: coarse) and (max-height: 500px)')
    let idle: number | undefined

    function onScroll() {
      if (!mobile.matches) return
      if (idle === undefined) bar.current?.classList.add('is-scrolling')
      window.clearTimeout(idle)
      idle = window.setTimeout(() => {
        bar.current?.classList.remove('is-scrolling')
        idle = undefined
      }, 200)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(idle)
    }
  }, [])

  return (
    <nav ref={bar} className="trip-bar" aria-label="Trip shortcuts">
      {links.map(({ text, href, shortcut }) => {
        if (!shortcut) return null
        const current = currentLink(pathname, href) ?? (pathname.startsWith(href) ? 'location' : undefined)
        return (
          <a key={href} href={href} aria-current={current}>
            {shortcut}
            {text}
          </a>
        )
      })}
    </nav>
  )
}
