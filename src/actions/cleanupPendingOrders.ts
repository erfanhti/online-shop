//@ts-nocheck

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Order from "@/models/Order";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

export async function cleanupPendingOrders() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session?.user?.id) return;

    const userId = session.user.id;

    await Order.deleteMany({
      userId,
      paymentStatus: "pending",
      status: "pending",
    });
  } catch (error) {
    console.error("Error in cleanupPendingOrders:", error);

    throw new Error("خطایی در فرآیند پاک‌سازی سفارش‌های معلق رخ داد");
  }
}
