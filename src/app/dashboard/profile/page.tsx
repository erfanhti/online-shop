import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import ErrorPage from "@/components/templates/ErrorPage";
import UserProfilePage from "@/components/templates/userPanelPages/UserProfilePage";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function Dashboard() {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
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

    const user = await User_Shop.findOne({ _id: userId }).select(
      "name email createdAt addresses nationalCode province city phoneNumber gender",
    );

    return <UserProfilePage user={JSON.parse(JSON.stringify(user))} />;
  } catch (error) {
    console.error("User Profile Page error:", error);
    return <ErrorPage error="خطا در بارگذاری پروفایل کاربر" />;
  }
}
