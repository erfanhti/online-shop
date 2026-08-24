import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/models/Product", () => ({
  default: {
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock("@/models/Coupon", () => ({
  default: {
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock("@/actions/emailActions", () => ({
  sendOrderConfirmationEmail: vi.fn(),
}));

import { applyStockAndCoupon } from "@/actions/orderActions";
import Coupon from "@/models/Coupon";
import Product from "@/models/Product";

const productModel = vi.mocked(Product);
const couponModel = vi.mocked(Coupon);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("applyStockAndCoupon", () => {
  const productId = new mongoose.Types.ObjectId();
  const orderId = new mongoose.Types.ObjectId();
  const session = { id: "session-1" } as never;

  it("decreases stock, increments totalSold, records sales, and consumes a coupon", async () => {
    productModel.findOneAndUpdate.mockResolvedValue({ _id: productId } as never);
    couponModel.findOneAndUpdate.mockResolvedValue({ used: 1 } as never);

    await expect(
      applyStockAndCoupon(
        [{ productId, quantity: 2 }],
        orderId,
        "  spring10 ",
        session,
      ),
    ).resolves.toBeUndefined();

    expect(productModel.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: productId, stock: { $gte: 2 } },
      {
        $inc: { stock: -2, totalSold: 2 },
        $push: {
          salesHistory: expect.objectContaining({ orderId, quantity: 2 }),
        },
      },
      { new: true, session },
    );
    expect(couponModel.findOneAndUpdate).toHaveBeenCalledWith(
      {
        code: "SPRING10",
        isActive: true,
        $or: [{ maxUse: null }, { $expr: { $lt: ["$used", "$maxUse"] } }],
      },
      { $inc: { used: 1 } },
      { new: true, session },
    );
  });

  it("applies every product item before consuming the coupon", async () => {
    productModel.findOneAndUpdate
      .mockResolvedValueOnce({ _id: productId } as never)
      .mockResolvedValueOnce({ _id: new mongoose.Types.ObjectId() } as never);
    couponModel.findOneAndUpdate.mockResolvedValue({ used: 1 } as never);

    await applyStockAndCoupon(
      [
        { productId, quantity: 1 },
        { productId: new mongoose.Types.ObjectId(), quantity: 3 },
      ],
      orderId,
      null,
      session,
    );

    expect(productModel.findOneAndUpdate).toHaveBeenCalledTimes(2);
    expect(couponModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("throws when a product does not have enough stock", async () => {
    productModel.findOneAndUpdate.mockResolvedValue(null);

    await expect(
      applyStockAndCoupon([{ productId, quantity: 5 }], orderId, null, session),
    ).rejects.toThrow("موجودی محصول کافی نیست");

    expect(couponModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("throws when the coupon is no longer available", async () => {
    productModel.findOneAndUpdate.mockResolvedValue({ _id: productId } as never);
    couponModel.findOneAndUpdate.mockResolvedValue(null);

    await expect(
      applyStockAndCoupon(
        [{ productId, quantity: 1 }],
        orderId,
        "expired-code",
        session,
      ),
    ).rejects.toThrow("کد تخفیف دیگر قابل استفاده نیست");
  });
});
