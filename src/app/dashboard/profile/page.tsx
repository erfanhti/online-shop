//@ts-nocheck

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import ErrorPage from "@/components/templates/ErrorPage";
import UserProfilePage from "@/components/templates/userPanelPages/UserProfilePage";

export default async function Dashboard() {
  try {
    const session = await getServerSession(authOptions);
    await connectDB();

    if (!session?.user?.id) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    const userId = session.user.id;

    const user = await User_Shop.findOne({ _id: userId })
      .select("name email createdAt")
      .lean();

    return <UserProfilePage user={JSON.parse(JSON.stringify(user))} />;
  } catch (error) {
    console.error("User Profile Page error:", error);
    return <ErrorPage error="خطا در بارگذاری پروفایل کاربر " />;
  }
}
