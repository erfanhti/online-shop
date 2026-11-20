import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("@/models/Order", () => ({ default: { updateMany: vi.fn() } }));
vi.mock("@/models/Cart", () => ({ default: { updateMany: vi.fn() } }));
vi.mock("@/models/WalletTransaction", () => ({
  default: { updateMany: vi.fn() },
}));

import Cart from "@/models/Cart";
import Order from "@/models/Order";
import WalletTransaction from "@/models/WalletTransaction";
import { cleanupExpiredPayments } from "@/utils/cleanupExpiredPayments";

const orderModel = vi.mocked(Order);
const cartModel = vi.mocked(Cart);
const walletTransactionModel = vi.mocked(WalletTransaction);

beforeEach(() => {
  vi.clearAllMocks();
  orderModel.updateMany.mockResolvedValue({ modifiedCount: 1 } as never);
  cartModel.updateMany.mockResolvedValue({ modifiedCount: 2 } as never);
  walletTransactionModel.updateMany.mockResolvedValue({
    modifiedCount: 3,
  } as never);
});

describe("cleanupExpiredPayments", () => {
  it("expires user orders, frees stale cart locks, and archives failed orders", async () => {
    const result = await cleanupExpiredPayments("user-1");

    expect(result).toEqual({
      cancelledOrders: 1,
      ordersMarkedForReview: 1,
      failedWalletCharges: 3,
      archivedFailedOrders: 1,
    });
    expect(orderModel.updateMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        userId: "user-1",
        paymentStatus: "pending",
        status: "pending",
      }),
      expect.objectContaining({
        $set: expect.objectContaining({
          paymentStatus: "failed",
          status: "cancelled",
        }),
      }),
    );
    expect(cartModel.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        checkoutLockToken: { $type: "string" },
        $or: [
          { checkoutLockExpiresAt: { $lte: expect.any(Date) } },
          { checkoutLockExpiresAt: null },
        ],
      }),
      { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
    );
    expect(orderModel.updateMany).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        userId: "user-1",
        paymentStatus: "failed",
        status: "cancelled",
        archivedAt: null,
      }),
      { $set: { archivedAt: expect.any(Date) } },
    );
  });

  it("runs global cleanup when no user is supplied", async () => {
    await cleanupExpiredPayments();

    expect(orderModel.updateMany).toHaveBeenNthCalledWith(
      1,
      expect.not.objectContaining({ userId: expect.anything() }),
      expect.any(Object),
    );
    expect(cartModel.updateMany).toHaveBeenCalledWith(
      expect.not.objectContaining({ userId: expect.anything() }),
      expect.any(Object),
    );
  });
});
