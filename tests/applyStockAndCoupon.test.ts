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

vi.mock("@/models/Order", () => ({
  default: {
    findOne: vi.fn(),
  },
}));

vi.mock("@/services/emailService", () => ({
  sendOrderConfirmationEmail: vi.fn(),
}));

import { applyStockAndCoupon } from "@/services/orderFulfillmentService";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/Product";

const productModel = vi.mocked(Product);
const couponModel = vi.mocked(Coupon);
const orderModel = vi.mocked(Order);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("applyStockAndCoupon", () => {
  const productId = new mongoose.Types.ObjectId();
  const orderId = new mongoose.Types.ObjectId();
  const session = { id: "session-1" } as never;

  beforeEach(() => {
    const query = {
      select: vi.fn().mockReturnThis(),
      session: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        products: [{ productId, quantity: 2 }],
        couponCode: "SPRING10",
      }),
    };
    orderModel.findOne.mockReturnValue(query as never);
  });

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
    const secondProductId = new mongoose.Types.ObjectId();
    vi.mocked(orderModel.findOne).mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      session: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        products: [
          { productId, quantity: 1 },
          { productId: secondProductId, quantity: 3 },
        ],
        couponCode: null,
      }),
    } as never);
    productModel.findOneAndUpdate
      .mockResolvedValueOnce({ _id: productId } as never)
      .mockResolvedValueOnce({ _id: new mongoose.Types.ObjectId() } as never);
    couponModel.findOneAndUpdate.mockResolvedValue({ used: 1 } as never);

    await applyStockAndCoupon(
      [
        { productId, quantity: 1 },
        { productId: secondProductId, quantity: 3 },
      ],
      orderId,
      null,
      session,
    );

    expect(productModel.findOneAndUpdate).toHaveBeenCalledTimes(2);
    expect(couponModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("throws when a product does not have enough stock", async () => {
    vi.mocked(orderModel.findOne).mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      session: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        products: [{ productId, quantity: 5 }],
        couponCode: null,
      }),
    } as never);
    productModel.findOneAndUpdate.mockResolvedValue(null);

    await expect(
      applyStockAndCoupon([{ productId, quantity: 5 }], orderId, null, session),
    ).rejects.toThrow("موجودی محصول کافی نیست");

    expect(couponModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("throws when the coupon is no longer available", async () => {
    vi.mocked(orderModel.findOne).mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      session: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        products: [{ productId, quantity: 1 }],
        couponCode: "EXPIRED-CODE",
      }),
    } as never);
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

  it("rejects an order that is not paid before touching inventory", async () => {
    orderModel.findOne.mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      session: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(null),
    } as never);

    await expect(
      applyStockAndCoupon([{ productId, quantity: 1 }], orderId, null, session),
    ).rejects.toThrow("Order is not eligible for fulfillment");

    expect(productModel.findOneAndUpdate).not.toHaveBeenCalled();
    expect(couponModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("rejects products that differ from the paid order", async () => {
    await expect(
      applyStockAndCoupon([{ productId, quantity: 1 }], orderId, null, session),
    ).rejects.toThrow("Order products do not match fulfillment request");

    expect(productModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("rejects a coupon that differs from the paid order", async () => {
    await expect(
      applyStockAndCoupon(
        [{ productId, quantity: 2 }],
        orderId,
        "OTHER10",
        session,
      ),
    ).rejects.toThrow("Order coupon does not match fulfillment request");

    expect(productModel.findOneAndUpdate).not.toHaveBeenCalled();
    expect(couponModel.findOneAndUpdate).not.toHaveBeenCalled();
  });
});
