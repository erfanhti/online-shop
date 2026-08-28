import type { ReactNode } from "react";

import PanelAdminLayout from "@/components/layout/PanelLayout";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { connection } from "next/server";
import { Suspense } from "react";

interface PanelLayoutProps {
  children: ReactNode;
}

async function PanelLayout({ children }: PanelLayoutProps) {
  await connection();
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session?.user?.role !== "admin") {
    redirect("/");
  }
  return (
    <div>
      <PanelAdminLayout>{children}</PanelAdminLayout>
    </div>
  );
}

export default function PanelLayoutWithSuspense({
  children,
}: PanelLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center" dir="rtl">
          <p>در حال بارگذاری پنل مدیریت...</p>
        </div>
      }
    >
      <PanelLayout>{children}</PanelLayout>
    </Suspense>
  );
}
