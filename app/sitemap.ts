import type { MetadataRoute } from 'next'
import { WEB_OUTLETS } from '@/lib/outlets'
import { isLiveMode, getRecentStoryRefs } from '@/lib/db'
import { rethrowUnlessBuilding } from '@/lib/cache'

// Stories arrive once a day, followed by a deploy that rebuilds this file.
export const revalidate = 21600

// Served at /sitemap.xml (200). Gives crawlers a clean, canonical list of the
// site's real pages so they don't have to discover them by rendering the SPA.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = 'https://www.spindetector.com'
  // Midnight, not this instant: a timestamp that moved on every render would make
  // each regeneration a new document, and so another ISR write.
  const now = new Date(new Date().toISOString().split('T')[0])

  const outletPages: MetadataRoute.Sitemap = WEB_OUTLETS.map((o) => ({
    url: `${base}/outlets/${o.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.7,
  }))

  // Recent story pages — best-effort at build; afterwards a DB hiccup keeps the
  // previous sitemap rather than caching one with the stories missing.
  let storyPages: MetadataRoute.Sitemap = []
  if (isLiveMode()) {
    try {
      const refs = await getRecentStoryRefs(10)
      const seen = new Set<string>()
      storyPages = refs.flatMap((r) => {
        const url = `${base}/story/${r.date}/${r.id}`
        if (seen.has(url)) return []
        seen.add(url)
        return [{ url, lastModified: new Date(r.date), changeFrequency: 'monthly' as const, priority: 0.5 }]
      })
    } catch (e) {
      console.error('Sitemap — recent stories failed:', e instanceof Error ? e.message : String(e))
      rethrowUnlessBuilding(e)
    }
  }

  return [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/outlets`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/spin-check`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ...outletPages,
    ...storyPages,
  ]
}
