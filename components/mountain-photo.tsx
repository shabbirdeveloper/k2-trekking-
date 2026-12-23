import Image from 'next/image'
import { preload } from 'react-dom'
import { responsiveCopies } from '../lib/images'
import type { PeakCard } from '../lib/mountains'

type Photo = PeakCard['photo']

export function MountainPhoto({ photo, hero = false, compact = false }: {
  photo: Photo; hero?: boolean; compact?: boolean
}) {
  const widths = compact ? photo.widths.filter(w => w <= 860) : photo.widths
  const width = widths.at(-1)!
  const url = (w: number) => '/mountains/' + photo.asset + '-' + w + '.webp'
  const copies = responsiveCopies(url(photo.widths.at(-1)!)).filter(c=>c.width < width)
  const fallback = copies.at(-1)?.url ?? url(width)
  const imageSrcSet = [...widths.map(w=>({url:url(w),width:w})),...copies]
    .sort((a,b)=>a.width-b.width).map(c=>c.url+' '+c.width+'w').join(', ')
  const imageSizes = compact ? '(max-width: 640px) 92vw, (max-width: 980px) 45vw, 430px'
    : '(max-width: 820px) 92vw, (max-width: 1420px) 50vw, 720px'
  if (hero) preload(fallback, { as: 'image', imageSrcSet, imageSizes, fetchPriority: 'high' })

  return <picture>
    <source srcSet={imageSrcSet} sizes={imageSizes} type="image/webp" />
    <Image unoptimized src={fallback} alt={photo.alt} title={photo.alt} width={width}
      height={Math.round(photo.height * width / photo.widths.at(-1)!)}
      loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} />
  </picture>
}

export function Credit({ photo }: { photo: Photo }) {
  return <small className="mt-credit">
    <a href={photo.source}>{photo.credit}</a> · <a href={photo.licenseUrl}>{photo.license}</a>
    {' · '}Resized and cropped where needed. Same licence applies.
  </small>
}
