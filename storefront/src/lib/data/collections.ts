import { catalogFetch, REVALIDATE } from "./catalog-fetch"
import { cache } from "react"
import { getProductsList } from "./products"
import { HttpTypes } from "@medusajs/types"

export const retrieveCollection = cache(async function (id: string) {
  return catalogFetch<HttpTypes.StoreCollectionResponse>(
    `/store/collections/${id}`,
    {},
    { tags: ["collections"], revalidate: REVALIDATE.collections }
  ).then(({ collection }) => collection)
})

export const getCollectionsList = cache(async function (
  offset: number = 0,
  limit: number = 100
): Promise<{ collections: HttpTypes.StoreCollection[]; count: number }> {
  return catalogFetch<HttpTypes.StoreCollectionListResponse>(
    "/store/collections",
    { limit, offset: 0 },
    { tags: ["collections"], revalidate: REVALIDATE.collections }
  ).then(({ collections }) => ({ collections, count: collections.length }))
})

export const getCollectionByHandle = cache(async function (
  handle: string
): Promise<HttpTypes.StoreCollection> {
  return catalogFetch<HttpTypes.StoreCollectionListResponse>(
    "/store/collections",
    { handle },
    { tags: ["collections"], revalidate: REVALIDATE.collections }
  ).then(({ collections }) => collections[0])
})

export const getCollectionWithProductsByHandle = cache(
  async (handle: string, countryCode: string): Promise<HttpTypes.StoreCollection | null> => {
    const collection = await getCollectionByHandle(handle)

    if (!collection) {
      return null
    }

    const { response } = await getProductsList({
      queryParams: { 
        id: collection.products?.map(p => p.id) || [],
      } as any,
      countryCode,
    })

    return {
      ...collection,
      products: response.products,
    } as unknown as HttpTypes.StoreCollection
  }
)

export const getCollectionsWithProducts = cache(
  async (countryCode: string): Promise<HttpTypes.StoreCollection[] | null> => {
    const { collections } = await getCollectionsList(0, 3)

    if (!collections) {
      return null
    }

    const collectionIds = collections
      .map((collection) => collection.id)
      .filter(Boolean) as string[]

    const { response } = await getProductsList({
      queryParams: { 
        id: collections.flatMap(collection => 
          collection.products?.map(p => p.id) || []
        ),
      } as any,
      countryCode,
    })

    response.products.forEach((product) => {
      const collection = collections.find(
        (collection) => collection.id === product.collection_id
      )

      if (collection) {
        if (!collection.products) {
          collection.products = []
        }

        collection.products.push(product as any)
      }
    })

    return collections as unknown as HttpTypes.StoreCollection[]
  }
)
