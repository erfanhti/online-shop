import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import CartPage from "@/components/templates/mainPages/CartPage";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import Cart from "@/models/Cart";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function Cart_Page() {
  return (
    <Suspense fallback={<PageSkeleton variant="cart" />}>
      <CartContent />
    </Suspense>
  );
}

async function CartContent() {
  await connection();
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  try {
    await connectDB();

    const cart = await Cart.findOne({ userId }).populate({
      path: "items.productId",
      model: "Product",
    });

    return (
      <div>
        <CartPage cartData={JSON.parse(JSON.stringify(cart))} />
      </div>
    );
  } catch (error) {
    console.error("Cart Page Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه سبد خرید" />;
  }
}
