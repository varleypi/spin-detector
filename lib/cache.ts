/** Cache-Control for responses the CDN should hold. Lower-case key on purpose:
 *  ImageResponse merges headers case-sensitively, and any other spelling adds a
 *  second value beside its default instead of replacing it. */
export function cdnCache(seconds: number, staleSeconds = 86400) {
  return {
    'cache-control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${staleSeconds}`,
  }
}

export const MINUTE = 60
export const HOUR = 3600
export const DAY = 86400

/**
 * For loaders that fall back to lesser content when the database is down.
 *
 * At build time the fallback is right: it beats a failed deploy. Afterwards it
 * is not, because it would replace a good cached page for the rest of the
 * cache window. Rethrowing keeps the good copy up, and Next retries shortly.
 */
export function rethrowUnlessBuilding(error: unknown): void {
  if (process.env.NEXT_PHASE !== 'phase-production-build') throw error
}
