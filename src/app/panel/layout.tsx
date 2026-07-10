//@ts-nocheck
export const dynamic = "force-dynamic";

import PanelAdminLayout from "@/components/layout/PanelLayout";

async function PanelLayout({ children }) {
  return (
    <div>
      <PanelAdminLayout>{children}</PanelAdminLayout>
    </div>
  );
}

export default PanelLayout;
