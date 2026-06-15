//@ts-nocheck

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import ErrorPage from "@/components/templates/ErrorPage";
import UserOrdersPage from "@/components/templates/userPanelPages/UserOrdersPage";

export default async function Dashboard() {
  try {
    const session = await getServerSession(authOptions);
    await connectDB();

    if (!session?.user?.id) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    const userId = session.user.id;

    const orders = await Order.find({ userId }).sort({ createdAt: -1 }).lean();

    return <UserOrdersPage orders={JSON.parse(JSON.stringify(orders))} />;
  } catch (error) {
    console.error("User Orders error:", error);
    return <ErrorPage error="خطا در بارگذاری لیست سفارشات" />;
  }
}
