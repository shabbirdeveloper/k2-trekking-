'use client'

import { useState } from 'react'
import type { Photo } from '../lib/site'
import { PhotoImage } from './ui'

type StoryPhoto = Photo & { title: string; caption: string }

export function StoryGallery({ photos }: { photos: StoryPhoto[] }) {
  const [index, setIndex] = useState(0)
  const current = photos[index]
  if (!current) return null

  function move(step: number) {
    setIndex(i => (i + step + photos.length) % photos.length)
  }

  return (
    <figure className="story-gallery" aria-label="Our team and trips" aria-roledescription="carousel"
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }}>
      {photos.map((photo, i) => (
        <PhotoImage key={photo.src} className={i === index ? 'backdrop is-current' : 'backdrop'}
          src={photo.src} alt={photo.alt} aria-hidden={i !== index} />
      ))}
      <figcaption>
        <div aria-live="polite" aria-atomic="true">
          <span className="sr-only">Photo {index + 1} of {photos.length}. </span>
          <strong>{current.title}</strong>
          {current.caption}
        </div>
        <div className="story-controls">
          <button type="button" aria-label="Previous photo" onClick={() => move(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
          </button>
          <button type="button" aria-label="Next photo" onClick={() => move(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
          </button>
        </div>
      </figcaption>
    </figure>
  )
}
