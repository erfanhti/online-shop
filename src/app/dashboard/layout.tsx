import { authOptions } from "../api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { Suspense } from "react";
import { connection } from "next/server";
import LayoutSkeleton from "@/components/skeletons/LayoutSkeleton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "داشبورد کاربر",
  description: "مدیریت حساب کاربری، سفارش‌ها و علاقه‌مندی‌ها در نکست شاپ.",
  robots: { index: false, follow: false },
};

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense fallback={<LayoutSkeleton variant="dashboard" />}>
      <AuthenticatedDashboard>
        {children}
      </AuthenticatedDashboard>
    </Suspense>
  );
}

async function AuthenticatedDashboard({ children }: DashboardLayoutProps) {
  await connection();
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/signin");
  }

  await connectDB();

  const user = await User_Shop.findById(session.user.id)
    .select("name email createdAt role")
    .lean();

  return (
    <UserDashboardLayout user={JSON.parse(JSON.stringify(user))}>
      {children}
    </UserDashboardLayout>
  );
}
