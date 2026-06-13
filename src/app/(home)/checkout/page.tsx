//@ts-nocheck

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import CheckoutPage from "@/components/templates/mainPages/CheckoutPage";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

async function Checkout() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    const userId = session?.user?.id;

    const cart = await Cart.findOne({ userId }).populate("items.productId");

    return (
      <div>
        <CheckoutPage cartData={JSON.parse(JSON.stringify(cart))} />
      </div>
    );
  } catch (error) {
    console.error("Database error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Checkout;
