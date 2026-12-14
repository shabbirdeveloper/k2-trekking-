'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

export function SiteNavigation({ links }: { links: readonly (readonly [string, string])[] }) {
  const pathname = usePathname()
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

  const navLinks = links.map(([text, href]) => (
    <a href={href} key={href} aria-current={pathname === href ? 'page' : undefined}>{text}</a>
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
