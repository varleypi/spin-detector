import { fetch as undiciFetch } from 'undici'

/**
 * A `fetch` that Next.js does not cache.
 *
 * Next patches the global `fetch` and, on any route that exports `revalidate`,
 * stores every response in the Data Cache as well as the rendered page. That
 * doubled the ISR writes for no benefit, and because the Data Cache outlives a
 * deployment, a rebuild could be handed yesterday's query results.
 *
 * `cache: 'no-store'` would avoid that too, but it makes the whole route
 * dynamic. Going round the patched global leaves the route's own `revalidate`
 * as the only cache.
 */
export const uncachedFetch = undiciFetch as unknown as typeof globalThis.fetch
