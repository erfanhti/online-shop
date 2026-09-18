import type { ReactNode } from "react";

import PanelAdminLayout from "@/components/layout/PanelLayout";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { connection } from "next/server";
import { Suspense, ViewTransition } from "react";
import LayoutSkeleton from "@/components/skeletons/LayoutSkeleton";

interface PanelLayoutProps {
  children: ReactNode;
}

export default function PanelLayoutWithSuspense({
  children,
}: PanelLayoutProps) {
  return (
    <Suspense fallback={<LayoutSkeleton variant="panel" />}>
      <PanelLayout>
        <ViewTransition>{children}</ViewTransition>
      </PanelLayout>
    </Suspense>
  );
}

async function PanelLayout({ children }: PanelLayoutProps) {
  await connection();

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId || session.user.role !== "ADMIN") {
    redirect("/");
  }
  return (
    <div>
      <PanelAdminLayout>{children}</PanelAdminLayout>
    </div>
  );
}
