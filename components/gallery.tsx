'use client'

import { useRef, useState } from 'react'
import type { Photo } from '../lib/site'

export function Gallery({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const active = photos[index]
  const move = (direction: number) => setIndex(previous => (previous + direction + photos.length) % photos.length)

  if (!active) return null
  return (
    <>
      <div className="gallery-grid">
        {photos.map(({ src, alt }, i) => (
          <button type="button" className="gallery-tile" key={src} aria-label={`Open photo ${i + 1}`} onClick={() => {
            setIndex(i)
            dialog.current?.showModal()
          }}>
            <img src={src} alt={alt} loading="lazy" decoding="async" />
          </button>
        ))}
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
        <img src={active.src} alt={active.alt} />
      </dialog>
    </>
  )
}
