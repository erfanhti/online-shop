//@ts-nocheck

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import ErrorPage from "@/components/templates/ErrorPage";
import UserOrdersPage from "@/components/templates/userPanelPages/UserOrdersPage";
import { cleanupPendingOrders } from "@/actions/cleanupPendingOrders";

export default async function Dashboard() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    const userId = session.user.id;

    await cleanupPendingOrders();

    const orders = await Order.find({ userId }).sort({ createdAt: -1 });

    return <UserOrdersPage orders={JSON.parse(JSON.stringify(orders))} />;
  } catch (error) {
    console.error("User Orders error:", error);
    return <ErrorPage error="خطا در بارگذاری لیست سفارشات" />;
  }
}
