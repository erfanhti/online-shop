//@ts-nocheck

import OrderDetailPage from "@/components/templates/adminPanelPages/OrderDetailPage";
import { getOrderById } from "@/actions/orderManagementActions";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";

export default async function OrderDetail({ params }) {
  const {
    orderId: [id],
  } = await params;

  try {
    await connectDB();
    const order = await getOrderById(id);
    return <OrderDetailPage order={order} />;
  } catch (error) {
    console.log(error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}
