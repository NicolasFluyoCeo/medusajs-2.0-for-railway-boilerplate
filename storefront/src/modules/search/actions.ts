"use server"

import { HttpTypes } from "@medusajs/types"
import { catalogFetch } from "@lib/data/catalog-fetch"
import { isGiftOnlyProduct } from "@lib/util/gift-product"

export type SearchHit = {
  objectID: string
  id: string
  title: string
  handle: string
  thumbnail: string | null
}

/**
 * Searches products with Medusa's own product search (title, description,
 * handle...). The catalog is small, so a separate search engine isn't needed.
 * @param {string} query - search query
 */
export async function search(query: string): Promise<SearchHit[]> {
  const { products } = await catalogFetch<HttpTypes.StoreProductListResponse>(
    "/store/products",
    { q: query || undefined, limit: 24, fields: "id,title,handle,thumbnail" },
    { tags: ["products"], revalidate: 60 }
  )

  return products
    .filter((p) => !isGiftOnlyProduct(p.id))
    .map((p) => ({
      objectID: p.id,
      id: p.id,
      title: p.title,
      handle: p.handle,
      thumbnail: p.thumbnail,
    }))
}
