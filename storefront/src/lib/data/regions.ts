import { catalogFetch, REVALIDATE } from "./catalog-fetch"
import medusaError from "@lib/util/medusa-error"
import { cache } from "react"
import { HttpTypes } from "@medusajs/types"

export const listRegions = cache(async function () {
  return catalogFetch<HttpTypes.StoreRegionListResponse>(
    "/store/regions",
    {},
    { tags: ["regions"], revalidate: REVALIDATE.regions }
  )
    .then(({ regions }) => regions)
    .catch(medusaError)
})

export const retrieveRegion = cache(async function (id: string) {
  return catalogFetch<HttpTypes.StoreRegionResponse>(
    `/store/regions/${id}`,
    {},
    { tags: ["regions"], revalidate: REVALIDATE.regions }
  )
    .then(({ region }) => region)
    .catch(medusaError)
})

const regionMap = new Map<string, HttpTypes.StoreRegion>()

export const getRegion = cache(async function (countryCode: string) {
  try {
    if (regionMap.has(countryCode)) {
      return regionMap.get(countryCode)
    }

    const regions = await listRegions()

    if (!regions) {
      return null
    }

    regions.forEach((region) => {
      region.countries?.forEach((c) => {
        regionMap.set(c?.iso_2 ?? "", region)
      })
    })

    const region = countryCode
      ? regionMap.get(countryCode)
      : regionMap.get("us")

    return region
  } catch (e: any) {
    return null
  }
})
