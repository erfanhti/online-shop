import { getOrders } from "@/actions/orderActions";
import OrdersPage from "@/components/templates/adminPanelPages/OrdersPage";
import ErrorPage from "@/components/templates/ErrorPage";

export default async function Orders({ searchParams }) {
  try {
    const page = Number((await searchParams)?.page) || 1;
    const status = (await searchParams)?.status || "";
    const search = (await searchParams)?.search || "";

    const { orders, totalPages, totalOrders } = await getOrders({
      page,
      status,
      search,
    });

    return (
      <OrdersPage
        orders={orders}
        totalPages={totalPages}
        totalOrders={totalOrders}
        currentPage={page}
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
          "خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید"
        }
      />
    );
  }
}
