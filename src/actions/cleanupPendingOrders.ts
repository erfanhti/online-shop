import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { cleanupExpiredPayments } from "@/utils/cleanupExpiredPayments";
import { getServerSession } from "next-auth";

export async function cleanupPendingOrders(): Promise<void> {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) return;

    await cleanupExpiredPayments(userId);
  } catch (error) {
    console.error("Error in cleanupPendingOrders:", error);
    throw new Error("خطایی در پاک‌سازی سفارش‌های معلق رخ داد");
  }
}
