export interface DiscountPricingInput {
  price: number;
  discount: number;
  discountEndsAt?: Date | string | null;
}

export function isDiscountActive(
  product: Pick<DiscountPricingInput, "discount" | "discountEndsAt">,
  now = Date.now(),
): boolean {
  if (product.discount <= 0) return false;
  if (!product.discountEndsAt) return true;

  const endsAt = new Date(product.discountEndsAt).getTime();
  return Number.isFinite(endsAt) && endsAt > now;
}

export function getProductPricing(
  product: DiscountPricingInput,
  now = Date.now(),
) {
  const hasActiveDiscount = isDiscountActive(product, now);
  const savedAmount = hasActiveDiscount
    ? (product.price * product.discount) / 100
    : 0;

  return {
    hasActiveDiscount,
    finalPrice: product.price - savedAmount,
    savedAmount,
  };
}
