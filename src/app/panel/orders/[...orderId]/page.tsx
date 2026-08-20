import OrderDetailPage from "@/components/templates/adminPanelPages/OrderDetailPage";
import { getOrderById } from "@/actions/orderActions";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";

export default async function OrderDetail({ params }) {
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
          "خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید"
        }
      />
    );
  }
}
