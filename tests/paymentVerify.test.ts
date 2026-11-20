import { beforeEach, describe, expect, it, vi } from "vitest";

const { verifyPaymentMock, redirectMock } = vi.hoisted(() => ({
  verifyPaymentMock: vi.fn(),
  redirectMock: vi.fn((url: URL | string) =>
    new Response(null, { status: 307, headers: { Location: String(url) } }),
  ),
}));

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("@/models/Order", () => ({
  default: {
    findOne: vi.fn(),
    findById: vi.fn(),
    updateOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}));
vi.mock("@/models/Cart", () => ({
  default: { updateOne: vi.fn(), deleteOne: vi.fn() },
}));
vi.mock("@/models/User", () => ({ default: { find: vi.fn(), findById: vi.fn() } }));
vi.mock("@/utils/zarinpal", () => ({ verifyPayment: verifyPaymentMock }));
vi.mock("@/actions/orderActions", () => ({ applyStockAndCoupon: vi.fn() }));
vi.mock("@/actions/emailActions", () => ({ sendOrderConfirmationEmail: vi.fn() }));
vi.mock("@/utils/dbTransaction", () => ({
  runTransaction: vi.fn(async (callback: (session: object) => unknown) =>
    callback({ id: "session" }),
  ),
}));
vi.mock("@/utils/createNotification", () => ({ createNotification: vi.fn() }));
vi.mock("next/server", () => ({ NextResponse: { redirect: redirectMock } }));

import Order from "@/models/Order";
import Cart from "@/models/Cart";
import { GET } from "@/app/api/payment/verify/route";

const orderModel = vi.mocked(Order);
const cartModel = vi.mocked(Cart);
const id = "507f1f77bcf86cd799439011";

beforeEach(() => {
  vi.clearAllMocks();
  process.env.NEXT_PUBLIC_BASE_URL = "http://localhost:3000";
});

describe("payment verification callback", () => {
  it("marks a matching definitive non-success callback as failed and releases its cart lock", async () => {
    orderModel.findOne.mockResolvedValue({
      _id: id,
      userId: "user-1",
      checkoutKey: "checkout-key",
      authority: "authority-1",
      paymentStatus: "pending",
      status: "pending",
      paymentExpiresAt: new Date(Date.now() + 60_000),
    } as never);
    orderModel.updateOne.mockResolvedValue({ modifiedCount: 1 } as never);

    const response = await GET(
      new Request(
        `http://localhost/api/payment/verify?orderId=${id}&Authority=authority-1&Status=NOK`,
      ),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/payment/failed");
    expect(orderModel.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: id,
        status: "pending",
        paymentStatus: "pending",
        authority: "authority-1",
      }),
      expect.objectContaining({
        $set: expect.objectContaining({
          status: "cancelled",
          paymentStatus: "failed",
        }),
      }),
    );
    expect(cartModel.updateOne).toHaveBeenCalledWith(
      { userId: "user-1", checkoutLockToken: "checkout-key" },
      { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
    );
    expect(verifyPaymentMock).not.toHaveBeenCalled();
  });

  it("moves a late verified payment to needs_review and removes its archive marker", async () => {
    const existing = {
      _id: id,
      status: "cancelled",
      paymentStatus: "failed",
      authority: "authority-late",
      totalPrice: 125_000,
      paymentExpiresAt: new Date(Date.now() - 60_000),
      createdAt: new Date(Date.now() - 31 * 60_000),
    };
    orderModel.findOne.mockResolvedValue(null);
    orderModel.findById.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(existing),
    } as never);
    verifyPaymentMock.mockResolvedValue({ success: true, refId: "ref-late" });
    orderModel.updateOne.mockResolvedValue({ modifiedCount: 1 } as never);

    const response = await GET(
      new Request(
        `http://localhost/api/payment/verify?orderId=${id}&Authority=authority-late&Status=OK`,
      ),
    );

    expect(response.headers.get("location")).toContain("status=review");
    expect(verifyPaymentMock).toHaveBeenCalledWith("authority-late", 125_000);
    expect(orderModel.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: id,
        authority: "authority-late",
        $or: expect.arrayContaining([
          {
            status: "cancelled",
            paymentStatus: { $in: ["pending", "failed"] },
          },
        ]),
      }),
      expect.objectContaining({
        $set: expect.objectContaining({
          paymentStatus: "needs_review",
          refId: "ref-late",
        }),
        $unset: { archivedAt: 1 },
      }),
    );
  });
});
