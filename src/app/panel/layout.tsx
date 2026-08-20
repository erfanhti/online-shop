export const dynamic = "force-dynamic";

import type { ReactNode } from "react";

import PanelAdminLayout from "@/components/layout/PanelLayout";

interface PanelLayoutProps {
  children: ReactNode;
}

async function PanelLayout({ children }: PanelLayoutProps) {
  return (
    <div>
      <PanelAdminLayout>{children}</PanelAdminLayout>
    </div>
  );
}

export default PanelLayout;
