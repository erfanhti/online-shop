import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { requestPaymentMock, getServerSessionMock, validateCouponMock } =
  vi.hoisted(() => ({
    requestPaymentMock: vi.fn(),
    getServerSessionMock: vi.fn(),
    validateCouponMock: vi.fn(),
  }));

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("@/models/Order", () => ({
  default: {
    findOne: vi.fn(),
    create: vi.fn(),
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
    deleteOne: vi.fn(),
  },
}));
vi.mock("@/models/Cart", () => ({
  default: { findOne: vi.fn(), updateOne: vi.fn(), findOneAndUpdate: vi.fn() },
}));
vi.mock("@/models/User", () => ({
  default: { findOne: vi.fn(), findById: vi.fn(), find: vi.fn() },
}));
vi.mock("@/models/ShippingMethod", () => ({ default: { findOne: vi.fn() } }));
vi.mock("@/models/Wallet", () => ({ default: { findOne: vi.fn() } }));
vi.mock("@/models/Product", () => ({ default: { findOneAndUpdate: vi.fn() } }));
vi.mock("@/models/Coupon", () => ({ default: { findOneAndUpdate: vi.fn() } }));
vi.mock("@/utils/zarinpal", () => ({ requestPayment: requestPaymentMock }));
vi.mock("@/actions/couponActions", () => ({ validateCoupon: validateCouponMock }));
vi.mock("@/actions/walletActions", () => ({
  decreaseWalletBalance: vi.fn(),
  increaseWalletBalance: vi.fn(),
}));
vi.mock("@/services/emailService", () => ({ sendOrderConfirmationEmail: vi.fn() }));
vi.mock("@/utils/requireAdminFn", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/utils/errorHelpers", () => ({
  isAuthError: vi.fn(() => false),
  isInsufficientBalanceError: vi.fn(() => false),
}));
vi.mock("@/utils/dbTransaction", () => ({ runTransaction: vi.fn() }));
vi.mock("@/utils/createNotification", () => ({ createNotification: vi.fn() }));
vi.mock("@/lib/validation", () => ({
  checkoutSchema: { safeParse: vi.fn(() => ({ success: true })) },
}));
vi.mock("next-auth", () => ({ getServerSession: getServerSessionMock }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import Cart from "@/models/Cart";
import Order from "@/models/Order";
import ShippingMethod from "@/models/ShippingMethod";
import UserShop from "@/models/User";
import { retryOrderPayment } from "@/actions/orderActions";

const cartModel = vi.mocked(Cart);
const orderModel = vi.mocked(Order);
const shippingMethodModel = vi.mocked(ShippingMethod);
const userModel = vi.mocked(UserShop);

beforeEach(() => {
  vi.clearAllMocks();
  getServerSessionMock.mockResolvedValue({ user: { id: "user-1" } });
  validateCouponMock.mockResolvedValue({ valid: true, code: "SAVE10", percent: 10 });
  requestPaymentMock.mockResolvedValue({
    success: true,
    authority: "new-authority",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/new-authority",
  });
  cartModel.updateOne.mockResolvedValue({ modifiedCount: 1 } as never);
  cartModel.findOneAndUpdate.mockResolvedValue({ _id: "cart-1" } as never);
  cartModel.findOne.mockReturnValue({
    populate: vi.fn().mockResolvedValue({
      _id: "cart-1",
      items: [
        {
          quantity: 2,
          productId: {
            _id: new mongoose.Types.ObjectId(),
            isActive: true,
            stock: 5,
            finalPrice: 1_000,
            price: 1_000,
            discount: 0,
            discountEndsAt: null,
            name: "Item",
            images: [{ url: "/item.jpg" }],
          },
        },
      ],
    }),
  } as never);
  userModel.findOne.mockReturnValue({
    lean: vi.fn().mockResolvedValue({
      addresses: [
        {
          _id: "address-1",
          title: "Home",
          province: "Province",
          city: "City",
          fullAddress: "Address",
          postalCode: "12345",
          phoneNumber: "09120000000",
          isDefault: true,
        },
      ],
    }),
  } as never);
  userModel.findById.mockReturnValue({
    select: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue({
      addresses: [
        {
          _id: "address-1",
          title: "Home",
          province: "Province",
          city: "City",
          fullAddress: "Address",
          postalCode: "12345",
          phoneNumber: "09120000000",
          isDefault: true,
        },
      ],
    }),
  } as never);
  shippingMethodModel.findOne.mockReturnValue({
    lean: vi.fn().mockResolvedValue({ value: "post", price: 500 }),
  } as never);
  orderModel.findOne
    .mockResolvedValueOnce({
      _id: "failed-order",
      userId: "user-1",
      paymentMethod: "card",
      paymentStatus: "failed",
      status: "cancelled",
      paymentExpiresAt: new Date(Date.now() + 10 * 60_000),
      checkoutKey: "old-checkout-key",
      shippingAddress: {
        title: "Home",
        province: "Province",
        city: "City",
        fullAddress: "Address",
        postalCode: "12345",
        phoneNumber: "09120000000",
      },
      shippingMethod: "post",
      couponCode: "SAVE10",
      notes: "note",
    } as never)
    .mockResolvedValueOnce(null as never);
  orderModel.create.mockResolvedValue({
    _id: new mongoose.Types.ObjectId(),
    orderNumber: "ORD-TEST",
    totalPrice: 2_300,
  } as never);
  orderModel.findOneAndUpdate.mockResolvedValue({
    _id: "new-order",
    authority: "new-authority",
  } as never);
});

describe("retryOrderPayment", () => {
  it("creates a fresh order from the current cart for a failed order", async () => {
    const failedOrderId = new mongoose.Types.ObjectId().toString();
    const result = await retryOrderPayment(failedOrderId);

    expect(result).toEqual({
      success: true,
      paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/new-authority",
      message: "",
    });
    expect(orderModel.create).toHaveBeenCalledTimes(1);
    const newOrder = orderModel.create.mock.calls[0]?.[0] as {
      userId: string;
      totalPrice: number;
      paymentStatus: string;
      checkoutKey: string;
      couponCode: string;
    };
    expect(newOrder).toEqual(
      expect.objectContaining({
        userId: "user-1",
        totalPrice: 2_300,
        paymentStatus: "pending",
        couponCode: "SAVE10",
      }),
    );
    expect(newOrder.checkoutKey).not.toBe("old-checkout-key");
    expect(orderModel.deleteOne).not.toHaveBeenCalled();
    expect(requestPaymentMock).toHaveBeenCalledWith(
      2_300,
      expect.stringContaining("ORD-"),
      expect.any(String),
    );
  });
});
