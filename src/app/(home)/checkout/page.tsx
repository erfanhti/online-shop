//@ts-nocheck

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import CheckoutPage from "@/components/templates/mainPages/CheckoutPage";
import Cart from "@/models/Cart";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

const serialize = (data) => JSON.parse(JSON.stringify(data));

async function Checkout() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    const userId = session?.user?.id;

    const cart = await Cart.findOne({ userId }).populate("items.productId");
    const user = await User_Shop.findById(userId).select("addresses");

    return (
      <div>
        <CheckoutPage cartData={serialize(cart)} userData={serialize(user)} />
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
