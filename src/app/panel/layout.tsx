//@ts-nocheck
import Layout from "@/components/layout/PanelLayout";

async function PanelLayout({ children }) {
  return (
    <div>
      <Layout>{children}</Layout>
    </div>
  );
}

export default PanelLayout;
