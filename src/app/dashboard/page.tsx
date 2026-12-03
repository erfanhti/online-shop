import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import Wishlist from "@/models/Wishlist";
import Product from "@/models/Product";
import User_Shop from "@/models/User";
import ErrorPage from "@/components/templates/ErrorPage";
import UserDashboardPage from "@/components/templates/userPanelPages/UserDashboardPage";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export default function Dashboard() {
  return (
    <Suspense fallback={<PageSkeleton variant="dashboard" />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  try {
    await connectDB();

    if (!userId) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    const [orders, wishlist, user] = await Promise.all([
      Order.find({ userId, archivedAt: null })
        .select("orderNumber status totalPrice createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Wishlist.findOne({ userId }).select("products").lean(),
      User_Shop.findById(userId).select("name email createdAt").lean(),
    ]);

    if (!user) {
      throw new Error("کاربر یافت نشد");
    }

    const favoritesCount = wishlist?.products?.length
      ? await Product.countDocuments({ _id: { $in: wishlist.products } })
      : 0;

    return (
      <UserDashboardPage
        user={serialize(user)}
        orders={serialize(orders)}
        favoritesCount={favoritesCount}
      />
    );
  } catch (error) {
    console.error("User Dashboard error:", error);
    return <ErrorPage error="خطا در بارگذاری داشبورد" />;
  }
}
