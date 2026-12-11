import type { MetadataRoute } from 'next'
import { allPaths, guidesByPath, origin, toursByPath } from '../lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return allPaths.map(path => {
    const modified = (toursByPath.get(path) || guidesByPath.get(path))?.modified
    return {
      url: origin + path,
      lastModified: modified && Number.isFinite(Date.parse(modified)) ? new Date(modified) : undefined,
    }
  })
}
