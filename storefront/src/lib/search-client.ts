import { search } from "@modules/search/actions"

// InstantSearch-compatible client backed by Medusa's product search (through
// a server action), so the search UI works without a MeiliSearch service.
export const searchClient = {
  async search(requests: { indexName: string; params?: { query?: string } }[]) {
    const results = await Promise.all(
      requests.map(async ({ indexName, params }) => {
        const query = params?.query ?? ""
        const hits = await search(query)
        return {
          index: indexName,
          hits,
          nbHits: hits.length,
          page: 0,
          nbPages: 1,
          hitsPerPage: hits.length,
          exhaustiveNbHits: true,
          processingTimeMS: 0,
          query,
          params: "",
        }
      })
    )
    return { results }
  },
} as any

export const SEARCH_INDEX_NAME = "products"
