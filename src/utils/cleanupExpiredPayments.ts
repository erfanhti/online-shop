import Order from "@/models/Order";
import Cart from "@/models/Cart";
import WalletTransaction from "@/models/WalletTransaction";
import connectDB from "@/utils/connectDB";

export interface CleanupExpiredPaymentsResult {
  cancelledOrders: number;
  ordersMarkedForReview: number;
  failedWalletCharges: number;
  archivedFailedOrders: number;
}

export async function cleanupExpiredPayments(
  userId?: string,
): Promise<CleanupExpiredPaymentsResult> {
  await connectDB();

  const now = new Date();
  const expirationDate = new Date(now.getTime() - 30 * 60 * 1000);
  const expiredPaymentFilter = {
    $or: [
      { paymentExpiresAt: { $lte: now } },
      { paymentExpiresAt: null, createdAt: { $lte: expirationDate } },
    ],
  };
  const userFilter = userId ? { userId } : {};

  const [cancelledOrders, ordersMarkedForReview, failedWalletCharges] =
    await Promise.all([
      Order.updateMany(
        {
          ...userFilter,
          ...expiredPaymentFilter,
          paymentStatus: "pending",
          status: "pending",
        },
        {
          $set: {
            status: "cancelled",
            paymentStatus: "failed",
            cancelReason: "other",
            cancelDescription: "مهلت پرداخت سفارش به پایان رسیده است",
          },
          $push: {
            statusHistory: { status: "cancelled", changedAt: now },
          },
        },
      ),
      Order.updateMany(
        {
          ...userFilter,
          ...expiredPaymentFilter,
          paymentStatus: "verifying",
          status: "pending",
        },
        { $set: { paymentStatus: "needs_review" } },
      ),
      WalletTransaction.updateMany(
        {
          ...userFilter,
          type: "charge",
          status: "pending",
          $or: [
            { expiresAt: { $lte: now } },
            { expiresAt: null, createdAt: { $lte: expirationDate } },
          ],
        },
        { $set: { status: "failed" } },
      ),
      Cart.updateMany(
        {
          ...userFilter,
          checkoutLockToken: { $type: "string" },
          $or: [
            { checkoutLockExpiresAt: { $lte: now } },
            { checkoutLockExpiresAt: null },
          ],
        },
        {
          $set: { checkoutLockToken: null, checkoutLockExpiresAt: null },
        },
      ),
    ]);

  const archivedFailedOrders = await Order.updateMany(
    {
      ...userFilter,
      paymentMethod: "card",
      paymentStatus: "failed",
      status: "cancelled",
      $or: [
        { paymentExpiresAt: { $lte: now } },
        { paymentExpiresAt: null, createdAt: { $lte: expirationDate } },
      ],
      archivedAt: null,
    },
    { $set: { archivedAt: now } },
  );

  return {
    cancelledOrders: cancelledOrders.modifiedCount,
    ordersMarkedForReview: ordersMarkedForReview.modifiedCount,
    failedWalletCharges: failedWalletCharges.modifiedCount,
    archivedFailedOrders: archivedFailedOrders.modifiedCount,
  };
}
