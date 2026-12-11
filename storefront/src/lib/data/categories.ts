import { HttpTypes } from "@medusajs/types"
import { catalogFetch, REVALIDATE } from "./catalog-fetch"
import { cache } from "react"

export const listCategories = cache(async function () {
  return catalogFetch<HttpTypes.StoreProductCategoryListResponse>(
    "/store/product-categories",
    { fields: "+category_children" },
    { tags: ["categories"], revalidate: REVALIDATE.categories }
  ).then(({ product_categories }) => product_categories)
})

export const getCategoriesList = cache(async function (
  offset: number = 0,
  limit: number = 100
) {
  return catalogFetch<HttpTypes.StoreProductCategoryListResponse>(
    "/store/product-categories",
    { limit, offset },
    { tags: ["categories"], revalidate: REVALIDATE.categories }
  )
})

export const getCategoryByHandle = cache(async function (
  categoryHandle: string[]
) {

  return catalogFetch<HttpTypes.StoreProductCategoryListResponse>(
    "/store/product-categories",
    { handle: categoryHandle },
    { tags: ["categories"], revalidate: REVALIDATE.categories }
  )
})
