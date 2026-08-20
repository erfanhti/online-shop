// @ts-nocheck
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import Wishlist from "@/models/Wishlist";
import User_Shop from "@/models/User";
import ErrorPage from "@/components/templates/ErrorPage";
import UserDashboardPage from "@/components/templates/userPanelPages/UserDashboardPage";

export default async function Dashboard() {
  try {
    const session = await getServerSession(authOptions);
    await connectDB();

    if (!session?.user?.id) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    const [orders, wishlist, user] = await Promise.all([
      Order.find({ userId: session.user.id })
        .select("orderNumber status totalPrice createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Wishlist.findOne({ userId: session.user.id }).select("products").lean(),
      User_Shop.findById(session.user.id).select("name email createdAt").lean(),
    ]);

    if (!user) {
      throw new Error("کاربر یافت نشد");
    }

    const favoritesCount = wishlist?.products?.length || 0;

    return (
      <UserDashboardPage
        user={JSON.parse(JSON.stringify(user))}
        orders={JSON.parse(JSON.stringify(orders))}
        favoritesCount={favoritesCount}
      />
    );
  } catch (error) {
    console.error("User Dashboard error:", error);
    return <ErrorPage error="خطا در بارگذاری داشبورد" />;
  }
}
