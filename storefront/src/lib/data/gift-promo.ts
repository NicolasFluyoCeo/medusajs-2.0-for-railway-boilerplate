import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { isGiftItem } from "@lib/util/is-gift-item"
import { getAuthHeaders } from "./cookies"

/**
 * "Gift with purchase" promo: when the trigger product is in the cart, the
 * gift product is added automatically as its own line item (metadata.is_gift).
 *
 * The $0 price is NOT set here. It comes from an automatic promotion created
 * in the Medusa admin (100% off the gift product, condition: trigger product
 * in cart). As a safety net, any gift line that still costs money after
 * promotions are applied is removed, so a missing or expired promotion never
 * charges customers for the gift.
 *
 * Disabled unless GIFT_PROMO_ENABLED=true and both product IDs are set.
 */
const config = {
  enabled: process.env.GIFT_PROMO_ENABLED === "true",
  triggerProductId: process.env.GIFT_TRIGGER_PRODUCT_ID,
  giftProductId: process.env.GIFT_PRODUCT_ID,
  // "order": one gift per order. "item": one gift per trigger unit bought.
  per: process.env.GIFT_PER === "item" ? "item" : "order",
}

const CART_FIELDS = "id,region_id,*items,items.total"

export async function syncGiftItems(cartId: string) {
  const { enabled, triggerProductId, giftProductId, per } = config
  if (!enabled || !triggerProductId || !giftProductId) return

  try {
    const headers = await getAuthHeaders()
    const { cart } = await sdk.store.cart.retrieve(
      cartId,
      { fields: CART_FIELDS },
      headers
    )
    const items = cart.items ?? []

    const triggerLines = items.filter(
      (i) => i.product_id === triggerProductId && !isGiftItem(i)
    )
    // While the trigger is in the cart, every unit of the gift product is
    // managed here: the promotion makes all of them free, so extra units the
    // customer added from the catalog are replaced by the correct gift lines.
    const giftLines = items.filter(
      (i) =>
        isGiftItem(i) ||
        (triggerLines.length > 0 && i.product_id === giftProductId)
    )

    const desired = triggerLines.length
      ? await desiredGifts(triggerLines, giftProductId, cart.region_id!, per)
      : new Map<string, number>()

    if (!sameGifts(giftLines, desired)) {
      for (const line of giftLines) {
        await sdk.store.cart.deleteLineItem(cartId, line.id, headers)
      }
      for (const [variantId, quantity] of Array.from(desired)) {
        await sdk.store.cart.createLineItem(
          cartId,
          { variant_id: variantId, quantity, metadata: { is_gift: true } },
          {},
          headers
        )
      }
    }

    if (desired.size) await removeChargedGifts(cartId)
  } catch (error) {
    // Never block the customer's cart action because of the promo.
    console.error("Gift promo sync failed:", error)
  }
}

/** Gift variant per trigger line, matched by variant title (e.g. size "8"). */
async function desiredGifts(
  triggerLines: HttpTypes.StoreCartLineItem[],
  giftProductId: string,
  regionId: string,
  per: string
) {
  const { product } = await sdk.store.product.retrieve(giftProductId, {
    region_id: regionId,
    fields: "variants.id,variants.title",
  })
  const variants = product.variants ?? []
  const pick = (title?: string | null) =>
    variants.find((v) => v.title === title)?.id ?? variants[0]?.id

  const gifts = new Map<string, number>()
  const lines = per === "item" ? triggerLines : triggerLines.slice(0, 1)

  for (const line of lines) {
    const variantId = pick(line.variant_title)
    if (!variantId) continue
    const qty = per === "item" ? line.quantity : 1
    gifts.set(variantId, (gifts.get(variantId) ?? 0) + qty)
  }
  return gifts
}

function sameGifts(
  giftLines: HttpTypes.StoreCartLineItem[],
  desired: Map<string, number>
) {
  if (giftLines.length !== desired.size) return false
  return giftLines.every(
    (l) => isGiftItem(l) && desired.get(l.variant_id!) === l.quantity
  )
}

async function removeChargedGifts(cartId: string) {
  const headers = await getAuthHeaders()
  const { cart } = await sdk.store.cart.retrieve(
    cartId,
    { fields: CART_FIELDS },
    headers
  )
  for (const line of (cart.items ?? []).filter(isGiftItem)) {
    if (Number(line.total) > 0) {
      console.warn(
        `Gift promo: line ${line.id} is not free (total ${line.total}). ` +
          "Check the automatic promotion in the Medusa admin. Removing gift."
      )
      await sdk.store.cart.deleteLineItem(cartId, line.id, headers)
    }
  }
}
