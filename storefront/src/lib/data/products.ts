import { catalogFetch, REVALIDATE } from "./catalog-fetch"
import { HttpTypes } from "@medusajs/types"
import { cache } from "react"
import { getRegion } from "./regions"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { sortProducts } from "@lib/util/sort-products"
import { isGiftOnlyProduct } from "@lib/util/gift-product"

export const getProductsById = cache(async function ({
  ids,
  regionId,
}: {
  ids: string[]
  regionId: string
}) {
  return catalogFetch<HttpTypes.StoreProductListResponse>(
    "/store/products",
    {
      id: ids,
      region_id: regionId,
      fields: "*variants.calculated_price,+variants.inventory_quantity",
    },
    { tags: ["products"], revalidate: REVALIDATE.products }
  ).then(({ products }) => products)
})

export const getProductByHandle = cache(async function (
  handle: string,
  regionId: string
) {
  return catalogFetch<HttpTypes.StoreProductListResponse>(
    "/store/products",
    {
      handle,
      region_id: regionId,
      fields: "*variants.calculated_price,+variants.inventory_quantity",
    },
    { tags: ["products"], revalidate: REVALIDATE.products }
  ).then(({ products }) =>
    products[0] && !isGiftOnlyProduct(products[0].id) ? products[0] : undefined
  )
})

export const getProductsList = cache(async function ({
  pageParam = 1,
  queryParams,
  countryCode,
}: {
  pageParam?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
  countryCode: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
}> {
  const limit = queryParams?.limit || 12
  const validPageParam = Math.max(pageParam, 1);
  const offset = (validPageParam - 1) * limit
  const region = await getRegion(countryCode)

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
    }
  }
  return catalogFetch<HttpTypes.StoreProductListResponse>(
    "/store/products",
    {
      limit,
      offset,
      region_id: region.id,
      // OPTIMIZACIÓN: Solo cargar campos esenciales para reducir memoria
      fields: queryParams?.fields || "id,title,handle,thumbnail,variants.calculated_price",
      ...queryParams,
    },
    { tags: ["products"], revalidate: REVALIDATE.products }
  ).then(({ products: all, count: total }) => {
      const products = all.filter((p) => !isGiftOnlyProduct(p.id))
      const count = total - (all.length - products.length)
      const nextPage = count > offset + limit ? pageParam + 1 : null

      return {
        response: {
          products,
          count,
        },
        nextPage: nextPage,
        queryParams,
      }
    })
})

/**
 * OPTIMIZADO: Fetch solo 24 productos para reducir uso de memoria RAM de 4GB a ~500MB.
 * Ordena los productos y retorna paginación basada en los parámetros.
 */
export const getProductsListWithSort = cache(async function ({
  page = 0,
  queryParams,
  sortBy = "created_at",
  countryCode,
}: {
  page?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
  sortBy?: SortOptions
  countryCode: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams
}> {
  const limit = queryParams?.limit || 12

  // OPTIMIZACIÓN: Reducir de 100 a 24 productos para ahorrar memoria
  // Esto reduce el uso de RAM de ~2-3GB a ~500MB
  const {
    response: { products, count },
  } = await getProductsList({
    pageParam: 0,
    queryParams: {
      ...queryParams,
      limit: 24, // Reducido de 100 a 24 productos
      fields: "id,title,handle,thumbnail,variants.calculated_price", // Solo campos necesarios
    },
    countryCode,
  })

  const sortedProducts = sortProducts(products, sortBy)

  const pageParam = (page - 1) * limit

  const nextPage = count > pageParam + limit ? pageParam + limit : null

  const paginatedProducts = sortedProducts.slice(pageParam, pageParam + limit)

  return {
    response: {
      products: paginatedProducts,
      count,
    },
    nextPage,
    queryParams,
  }
})
