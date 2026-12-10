import { describe, expect, it } from "vitest";
import { getProductPricing, isDiscountActive } from "@/utils/productPricing";

describe("product pricing with timed discounts", () => {
  const now = new Date("2026-12-10T12:00:00.000Z").getTime();

  it("keeps a discount without an end date active", () => {
    expect(isDiscountActive({ discount: 20, discountEndsAt: null }, now)).toBe(
      true,
    );
  });

  it("applies a timed discount before its end", () => {
    expect(
      getProductPricing(
        {
          price: 100_000,
          discount: 20,
          discountEndsAt: new Date(now + 60_000),
        },
        now,
      ),
    ).toEqual({
      hasActiveDiscount: true,
      finalPrice: 80_000,
      savedAmount: 20_000,
    });
  });

  it("restores the base price after the end", () => {
    expect(
      getProductPricing(
        {
          price: 100_000,
          discount: 20,
          discountEndsAt: new Date(now),
        },
        now,
      ),
    ).toEqual({
      hasActiveDiscount: false,
      finalPrice: 100_000,
      savedAmount: 0,
    });
  });
});
