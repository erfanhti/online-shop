// @ts-nocheck
export const dynamic = "force-dynamic";

import { authOptions } from "../api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";

export default async function DashboardLayout({ children }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/signin");
  }

  await connectDB();
  const user = await User_Shop.findById(session.user.id)
    .select("name email createdAt")
    .lean();

  return (
    <UserDashboardLayout user={JSON.parse(JSON.stringify(user))}>
      {children}
    </UserDashboardLayout>
  );
}
