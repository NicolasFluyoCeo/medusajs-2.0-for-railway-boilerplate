// While the gift promo runs, the gift product is gift-only: it isn't listed,
// searchable or purchasable, so its stock is kept for the promotion.
export const isGiftOnlyProduct = (productId?: string | null) =>
  !!productId &&
  process.env.GIFT_PROMO_ENABLED === "true" &&
  productId === process.env.GIFT_PRODUCT_ID
