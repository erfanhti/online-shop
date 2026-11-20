import { cleanupPendingOrders } from "@/actions/cleanupPendingOrders";
import { getMethods } from "@/actions/ShippingMethodActions";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import CheckoutPage from "@/components/templates/mainPages/CheckoutPage";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import User_Shop from "@/models/User";
import Wallet from "@/models/Wallet";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { cleanUserCart } from "@/utils/cleanUserCart";

export const metadata: Metadata = {
  title: "تکمیل سفارش",
  description: "آدرس، روش ارسال و شیوه پرداخت سفارش خود را انتخاب کنید.",
  robots: { index: false, follow: false },
};

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export default function Checkout() {
  return (
    <Suspense fallback={<PageSkeleton variant="checkout" />}>
      <CheckoutContent />
    </Suspense>
  );
}

async function CheckoutContent() {
  await connection();
  await connectDB();

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/signin?callbackUrl=/checkout");
  }
  await cleanUserCart(userId);
  const cartData = await Cart.findOne({ userId }).populate("items.productId");

  if (!cartData || cartData.items.length === 0) {
    redirect("/cart");
  }

  const validItems = cartData.items.filter((item) => item.productId !== null);
  if (validItems.length === 0) {
    await Cart.findByIdAndUpdate(cartData._id, { $set: { items: [] } });
    redirect("/cart");
  }

  try {
    await cleanupPendingOrders();

    const [userData, shippingMethods, walletDoc, hasFailedPayment] = await Promise.all([
      User_Shop.findById(userId).select("addresses"),
      getMethods(),
      Wallet.findOne({ userId }).lean(),
      Order.exists({
        userId,
        paymentMethod: "card",
        paymentStatus: "failed",
        archivedAt: null,
      }),
    ]);

    return (
      <div>
        <CheckoutPage
          cartData={serialize({ ...cartData.toObject(), items: validItems })}
          userData={serialize(userData)}
          shippingMethods={serialize(shippingMethods)}
          walletBalance={walletDoc?.balance || 0}
          hasFailedPayment={Boolean(hasFailedPayment)}
        />
      </div>
    );
  } catch (error) {
    console.error("Database error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه تکمیل اطلاعات خرید" />;
  }
}
