import { sdk } from "@lib/config"

/**
 * Cached read for public catalog data (products, collections, categories,
 * regions). Results are cached by Next.js for `revalidate` seconds and can be
 * invalidated early with revalidateTag(tag).
 *
 * The sdk.store.* helpers take headers as their last argument, so passing
 * `{ next: {...} }` there sends it as an HTTP header and never caches.
 * Calling sdk.client.fetch lets the `next`/`cache` options reach fetch().
 *
 * Never use this for cart, customer, order or checkout data.
 */
export function catalogFetch<T>(
  path: string,
  query: Record<string, unknown>,
  { tags, revalidate }: { tags: string[]; revalidate: number }
): Promise<T> {
  return sdk.client.fetch<T>(path, {
    query,
    cache: "force-cache",
    next: { tags, revalidate },
  })
}

/** Seconds catalog data may be stale (e.g. a price edited in the admin). */
export const REVALIDATE = {
  products: 60,
  collections: 300,
  categories: 300,
  regions: 3600,
}
