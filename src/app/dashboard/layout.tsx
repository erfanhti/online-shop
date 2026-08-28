import { authOptions } from "../api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { Suspense } from "react";
import { connection } from "next/server";

interface DashboardLayoutProps {
  children: ReactNode;
}

async function AuthenticatedDashboard({ children }: DashboardLayoutProps) {
  await connection();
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

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center" dir="rtl">
          <p>در حال بارگذاری داشبورد...</p>
        </div>
      }
    >
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
