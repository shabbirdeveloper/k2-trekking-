'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { PhotoImage } from './ui'

// Bearings in the cylindrical render, measured clockwise from north at 35.740 N, 76.507 E.
// The glacier marker points down the Baltoro valley, below the distant skyline.
const landmarks = [
  { name: 'K2', bearing: 2.1, elevation: 12.2 },
  { name: 'Broad Peak', bearing: 32.7, elevation: 16.1 },
  { name: 'Baltoro Glacier', bearing: -92, elevation: -5 },
]

const wrap = (degrees: number) => ((degrees + 180) % 360 + 360) % 360 - 180
const verticalDegrees = 360 * 1408 / 8192

export function MountainPanorama() {
  const [bearing, setBearing] = useState(landmarks[0].bearing)
  const [expanded, setExpanded] = useState(false)
  const modal = useRef<HTMLDialogElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const animation = useRef(0)
  const drag = useRef<{ id: number; x: number; bearing: number; scale: number } | null>(null)
  const active = landmarks.find(point => Math.abs(wrap(point.bearing - bearing)) < 4)
  const heading = (Math.round(bearing) + 360) % 360
  // Tilt down towards the glacier to keep the valley clear of the title and controls.
  const valley = Math.max(0, 1 - Math.abs(wrap(bearing - landmarks[2].bearing)) / 55)
  const tilt = -10.8 * valley ** 2 * (3 - 2 * valley)

  useEffect(() => () => cancelAnimationFrame(animation.current), [])
  useEffect(() => {
    if (expanded) modal.current?.showModal()
  }, [expanded])

  function turn(target: number) {
    cancelAnimationFrame(animation.current)
    const delta = wrap(target - bearing)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBearing(wrap(target))
      return
    }
    const start = performance.now()
    const duration = Math.min(740, 240 + Math.abs(delta) * 4)
    function advance(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration))
      setBearing(wrap(bearing + delta * (1 - (1 - t) ** 3)))
      if (t < 1) animation.current = requestAnimationFrame(advance)
    }
    animation.current = requestAnimationFrame(advance)
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    cancelAnimationFrame(animation.current)
    const layer = event.currentTarget
    layer.setPointerCapture(event.pointerId)
    const width = layer.firstElementChild!.getBoundingClientRect().width
    drag.current = { id: event.pointerId, x: event.clientX, bearing, scale: 360 / width }
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    setBearing(wrap(start.bearing - (event.clientX - start.x) * start.scale))
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      turn(bearing + (event.key === 'ArrowLeft' ? -12 : 12))
    } else if (event.key === 'Home') {
      event.preventDefault()
      turn(landmarks[0].bearing)
    }
  }

  function toggleView() {
    if (expanded) modal.current?.close()
    else setExpanded(true)
  }

  const viewer = (
    <div className="mountain-view">
      <div className="mountain-window" onKeyDown={navigate} tabIndex={0} role="group"
        aria-label="Concordia terrain model. Drag or use left and right arrow keys to rotate. Home returns to K2."
        onPointerDown={startDrag} onPointerMove={pan} onLostPointerCapture={() => { drag.current = null }}>
        <div className={'mountain-strip' + (Math.abs(bearing) > 120 ? ' wrap-horizon' : '')}
          style={{ transform: 'translate(' + (-50 - bearing / 3.6) + '%, ' + (-50 + tilt * 100 / verticalDegrees) + '%)' }}>
          <PhotoImage className="mountain-tile" src="/media/concordia-relief.webp"
            alt="Terrain illustration of K2, Broad Peak and the Baltoro Glacier seen from above Concordia" />
          {active && <span className="mountain-pin" aria-hidden="true" style={{
            left: (50 + active.bearing / 3.6) + '%',
            top: (50 - (active.elevation - 5) * 100 / verticalDegrees) + '%',
          }}>{active.name}</span>}
        </div>
      </div>
      <div className="mountain-place">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 22S3 12 3 9a9 9 0 1 1 18 0c0 3-9 13-9 13Zm0-9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" /></svg>
        Concordia, Pakistan
      </div>
      <button type="button" className="mountain-expand" ref={expandButton} onClick={toggleView}
        aria-label={expanded ? 'Close expanded panorama' : 'Expand panorama'}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={expanded ? 'M5 5l14 14M19 5 5 19' : 'M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6'} />
        </svg>
      </button>
      <div className="mountain-copy">
        <h2>Karakoram in 360°</h2>
        <p>Drag to explore the mountains around Concordia.</p>
        <div className="mountain-tools">
          <div className="mountain-places" role="group" aria-label="Look towards">
            {landmarks.map(point => (
              <button type="button" key={point.name} aria-pressed={active === point} onClick={() => turn(point.bearing)}>
                {point.name}
              </button>
            ))}
          </div>
          <div className="mountain-arrows">
            {[-1, 1].map(direction => (
              <button key={direction} type="button" aria-label={direction === -1 ? 'Rotate left' : 'Rotate right'}
                onClick={() => turn(bearing + direction * 30)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={direction === -1 ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'} /></svg>
              </button>
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">{active?.name}</span>
    </div>
  )

  return (
    <section className="wrap panorama" id="panorama" aria-label="Karakoram in 360 degrees">
      <div className="mountain-frame">{!expanded && viewer}</div>
      <div className="mountain-credit">
        <span>Illustrated terrain model · <a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a>, SRTM courtesy of the U.S. Geological Survey</span>
        <span>{String(heading).padStart(3, '0')}°</span>
      </div>
      <dialog ref={modal} className="mountain-dialog" aria-label="Expanded panorama of Concordia"
        onClose={() => {
          setExpanded(false)
          requestAnimationFrame(() => expandButton.current?.focus({ preventScroll: true }))
        }}>
        {expanded && viewer}
      </dialog>
    </section>
  )
}
