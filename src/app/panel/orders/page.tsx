import { getOrders } from "@/actions/orderActions";
import OrdersPage from "@/components/templates/adminPanelPages/OrdersPage";
import ErrorPage from "@/components/templates/ErrorPage";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";
import type { OrderStatus } from "@/models/Order";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

interface OrdersPageProps {
  searchParams: Promise<{
    page?: string | string[];
    status?: string | string[];
    search?: string | string[];
  }>;
}

export default function Orders({ searchParams }: OrdersPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersContent({ searchParams }: OrdersPageProps) {
  await connection();

  try {
    const resolvedSearchParams = await searchParams;
    const status = (
      Array.isArray(resolvedSearchParams.status)
        ? resolvedSearchParams.status[0] || ""
        : resolvedSearchParams.status || ""
    ) as OrderStatus | "";
    const search = Array.isArray(resolvedSearchParams.search)
      ? resolvedSearchParams.search[0] || ""
      : resolvedSearchParams.search || "";

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const { orders, totalPages, totalOrders } = await getOrders({
      skip,
      limit,
      status,
      search,
    });

    return (
      <OrdersPage
        orders={orders}
        totalPages={totalPages}
        totalOrders={totalOrders}
        currentPage={currentPage}
        currentStatus={status}
        currentSearch={search}
      />
    );
  } catch (error: unknown) {
    console.error("Orders Error:", error);
    return (
      <ErrorPage
        error={
          (error instanceof Error ? error.message : undefined) ||
          "خطا در دریافت اطلاعات صفحه لیست سفارشات"
        }
      />
    );
  }
}
