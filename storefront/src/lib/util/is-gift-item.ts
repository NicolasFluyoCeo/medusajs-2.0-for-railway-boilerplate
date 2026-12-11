/** Line items added automatically by the gift-with-purchase promo. */
export const isGiftItem = (item: {
  metadata?: Record<string, unknown> | null
}) => item.metadata?.is_gift === true
