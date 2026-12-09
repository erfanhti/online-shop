import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("@/utils/dbTransaction", () => ({
  runTransaction: vi.fn(async (callback: (session: unknown) => unknown) =>
    callback({ id: "transaction-session" }),
  ),
}));
vi.mock("@/services/walletService", () => ({
  decreaseWalletBalance: vi.fn(),
  increaseWalletBalance: vi.fn(),
}));
vi.mock("@/services/emailService", () => ({
  sendOrderConfirmationEmail: vi.fn(),
}));
vi.mock("@/models/Order", () => ({
  default: {
    findById: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}));
vi.mock("@/models/Product", () => ({ default: { updateOne: vi.fn() } }));
vi.mock("@/models/Coupon", () => ({ default: { updateOne: vi.fn() } }));
vi.mock("@/models/Cart", () => ({ default: {} }));
vi.mock("@/models/User", () => ({ default: {} }));
vi.mock("@/models/ShippingMethod", () => ({ default: {} }));
vi.mock("@/lib/validation", () => ({ checkoutSchema: {} }));
vi.mock("@/actions/couponActions", () => ({ validateCoupon: vi.fn() }));
vi.mock("@/utils/requireAdminFn", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/utils/errorHelpers", () => ({
  isAuthError: vi.fn(() => false),
  isInsufficientBalanceError: vi.fn(() => false),
}));
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { cancelOrder } from "@/actions/orderActions";
import { increaseWalletBalance } from "@/services/walletService";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getServerSession } from "next-auth";

const orderModel = vi.mocked(Order);
const productModel = vi.mocked(Product);
const couponModel = vi.mocked(Coupon);
const getSession = vi.mocked(getServerSession);
const increaseBalance = vi.mocked(increaseWalletBalance);

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({
    user: { id: "user-1", role: "USER" },
  } as never);
  productModel.updateOne.mockResolvedValue({ acknowledged: true } as never);
  couponModel.updateOne.mockResolvedValue({ acknowledged: true } as never);
});

function createOrder(paymentStatus: "pending" | "paid") {
  return {
    _id: new mongoose.Types.ObjectId(),
    userId: { toString: () => "user-1" },
    orderNumber: "NS-1001",
    status: "pending",
    paymentStatus,
    totalPrice: 750_000,
    couponCode: "SPRING10",
    products: [
      {
        productId: new mongoose.Types.ObjectId(),
        quantity: 2,
      },
    ],
  };
}

describe("cancelOrder", () => {
  it("refunds a paid order to the wallet and restores stock and coupon usage", async () => {
    const order = createOrder("paid");
    orderModel.findById.mockResolvedValue(order as never);
    orderModel.findOneAndUpdate.mockResolvedValue({
      ...order,
      status: "cancelled",
      paymentStatus: "refunded",
    } as never);

    const result = await cancelOrder(order._id.toString(), "changed_mind", "");

    expect(result.success).toBe(true);
    expect(orderModel.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: order._id,
        status: { $in: ["pending"] },
        paymentStatus: "paid",
      }),
      expect.objectContaining({
        $set: expect.objectContaining({
          status: "cancelled",
          paymentStatus: "refunded",
        }),
      }),
      expect.objectContaining({ new: true, session: expect.anything() }),
    );
    expect(productModel.updateOne).toHaveBeenCalledWith(
      { _id: order.products[0].productId },
      {
        $inc: { stock: 2, totalSold: -2 },
        $pull: { salesHistory: { orderId: order._id } },
      },
      { session: expect.anything() },
    );
    expect(increaseBalance).toHaveBeenCalledWith(
      order.userId.toString(),
      750_000,
      "refund",
      expect.stringContaining(order.orderNumber),
      { orderId: order._id },
      { session: expect.anything() },
    );
    expect(couponModel.updateOne).toHaveBeenCalledWith(
      { code: "SPRING10", used: { $gt: 0 } },
      { $inc: { used: -1 } },
      { session: expect.anything() },
    );
  });

  it("cancels an unpaid order without refunding money or restoring stock", async () => {
    const order = createOrder("pending");
    orderModel.findById.mockResolvedValue(order as never);
    orderModel.findOneAndUpdate.mockResolvedValue({
      ...order,
      status: "cancelled",
    } as never);

    const result = await cancelOrder(order._id.toString(), "changed_mind", "");

    expect(result.success).toBe(true);
    expect(increaseBalance).not.toHaveBeenCalled();
    expect(productModel.updateOne).not.toHaveBeenCalled();
    expect(couponModel.updateOne).not.toHaveBeenCalled();
  });

  it("rejects cancellation by a different user", async () => {
    const order = createOrder("paid");
    orderModel.findById.mockResolvedValue(order as never);
    getSession.mockResolvedValue({
      user: { id: "different-user", role: "USER" },
    } as never);

    const result = await cancelOrder(order._id.toString(), "changed_mind", "");

    expect(result.success).toBe(false);
    expect(orderModel.findOneAndUpdate).not.toHaveBeenCalled();
    expect(increaseBalance).not.toHaveBeenCalled();
  });
});
