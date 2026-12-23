'use client'

import { useRef, useState } from 'react'
import { photoDescription } from '../lib/images'
import type { Photo } from '../lib/site'
import { PhotoImage } from './ui'

export function Gallery({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const active = photos[index]
  const move = (direction: number) => setIndex(previous => (previous + direction + photos.length) % photos.length)

  if (!active) return null
  return (
    <>
      <div className="gallery-grid">
        {photos.map(({ src, alt }, i) => {
          const description = photoDescription(src, alt)
          return <figure key={src}>
            <button type="button" className="gallery-tile" aria-label={description ? `Open photo: ${description}` : `Open photo ${i + 1}`} onClick={() => {
              setIndex(i)
              dialog.current?.showModal()
            }}>
              <PhotoImage src={src} alt={description} sizes="(max-width: 760px) 46vw, 440px" />
            </button>
            <figcaption>{description}</figcaption>
          </figure>
        })}
      </div>
      <dialog ref={dialog} className="lightbox" aria-label="Expedition photos" onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
        <div className="lightbox-controls">
          <button type="button" onClick={() => move(-1)} aria-label="Previous photo">←</button>
          <span aria-live="polite">{index + 1} / {photos.length}</span>
          <button type="button" onClick={() => move(1)} aria-label="Next photo">→</button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close gallery">×</button>
        </div>
        <PhotoImage src={active.src} alt={photoDescription(active.src, active.alt)} />
      </dialog>
    </>
  )
}
