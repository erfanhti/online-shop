//@ts-nocheck

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import CartPage from "@/components/templates/mainPages/CartPage";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import Cart from "@/models/Cart";

async function Cart_Page() {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    const cart = await Cart.findOne({ userId: session?.user?.id }).populate({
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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Cart_Page;
