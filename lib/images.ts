import dimensions from '../content/generated-image-sizes.json'
import photoDescriptions from '../content/photo-alt.json'

const imageSizes: Readonly<Record<string, readonly number[]>> = dimensions
const descriptions: Readonly<Record<string, string>> = photoDescriptions

export function imageDimensions(src: string) {
  const size = imageSizes[src]
  if (!size) throw new Error(`Image dimensions are missing for ${src}`)
  const [width, height] = size
  return { width, height }
}

export function photoDescription(src: string, alt: string) {
  return alt.trim() || descriptions[src] || ''
}
