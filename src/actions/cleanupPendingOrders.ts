import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Order from "@/models/Order";
import WalletTransaction from "@/models/WalletTransaction";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

export async function cleanupPendingOrders(): Promise<void> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session?.user?.id) return;

    const userId = session.user.id;

    const now = new Date();
    const expirationDate = new Date(now.getTime() - 30 * 60 * 1000);
    await Order.updateMany({
      userId,
      paymentStatus: "pending",
      status: "pending",
      $or: [
        { paymentExpiresAt: { $lte: now } },
        {
          paymentExpiresAt: null,
          createdAt: { $lte: expirationDate },
        },
      ],
    }, {
      $set: {
        status: "cancelled",
        paymentStatus: "failed",
        cancelReason: "other",
        cancelDescription: "مهلت پرداخت سفارش به پایان رسیده است",
      },
      $push: {
        statusHistory: { status: "cancelled", changedAt: now },
      },
    });

    await Order.updateMany({
      userId,
      paymentStatus: "verifying",
      status: "pending",
      $or: [
        { paymentExpiresAt: { $lte: now } },
        { paymentExpiresAt: null, createdAt: { $lte: expirationDate } },
      ],
    }, {
      $set: { paymentStatus: "needs_review" },
    });

    await WalletTransaction.updateMany({
      userId,
      type: "charge",
      status: "pending",
      $or: [
        { expiresAt: { $lte: now } },
        { expiresAt: null, createdAt: { $lte: expirationDate } },
      ],
    }, {
      $set: { status: "failed" },
    });
  } catch (error) {
    console.error("Error in cleanupPendingOrders:", error);

    throw new Error("خطایی در فرآیند پاک‌سازی سفارش‌های معلق رخ داد");
  }
}
