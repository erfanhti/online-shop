import Order from "@/models/Order";
import WalletTransaction from "@/models/WalletTransaction";
import connectDB from "@/utils/connectDB";

export interface CleanupExpiredPaymentsResult {
  cancelledOrders: number;
  ordersMarkedForReview: number;
  failedWalletCharges: number;
}

export async function cleanupExpiredPayments(): Promise<CleanupExpiredPaymentsResult> {
  await connectDB();

  const now = new Date();
  const expirationDate = new Date(now.getTime() - 30 * 60 * 1000);
  const expiredPaymentFilter = {
    $or: [
      { paymentExpiresAt: { $lte: now } },
      { paymentExpiresAt: null, createdAt: { $lte: expirationDate } },
    ],
  };

  const [cancelledOrders, ordersMarkedForReview, failedWalletCharges] =
    await Promise.all([
      Order.updateMany(
        {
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
          ...expiredPaymentFilter,
          paymentStatus: "verifying",
          status: "pending",
        },
        { $set: { paymentStatus: "needs_review" } },
      ),
      WalletTransaction.updateMany(
        {
          type: "charge",
          status: "pending",
          $or: [
            { expiresAt: { $lte: now } },
            { expiresAt: null, createdAt: { $lte: expirationDate } },
          ],
        },
        { $set: { status: "failed" } },
      ),
    ]);

  return {
    cancelledOrders: cancelledOrders.modifiedCount,
    ordersMarkedForReview: ordersMarkedForReview.modifiedCount,
    failedWalletCharges: failedWalletCharges.modifiedCount,
  };
}
