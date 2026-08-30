import OrderDetailPage from "@/components/templates/adminPanelPages/OrderDetailPage";
import { getOrderById } from "@/actions/orderActions";
import ErrorPage from "@/components/templates/ErrorPage";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function OrderDetail({ params }) {
  return (
    <Suspense fallback={<PageSkeleton variant="detail" />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}

async function OrderDetailContent({ params }) {
  await connection();

  const {
    orderId: [id],
  } = await params;

  try {
    const order = await getOrderById(id);
    return (
      <div>
        <OrderDetailPage order={order} />
      </div>
    );
  } catch (error) {
    console.error("Order Detail Error:", error);
    return (
      <ErrorPage
        error={
          (error instanceof Error ? error.message : undefined) ||
          "خطا در دریافت اطلاعات صفحه جزییات سفارش"
        }
      />
    );
  }
}
