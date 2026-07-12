//@ts-nocheck

import { cleanupPendingOrders } from "@/actions/cleanupPendingOrders";
import { getMethods } from "@/actions/ShippingMethodActions";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import CheckoutPage from "@/components/templates/mainPages/CheckoutPage";
import Cart from "@/models/Cart";
import User_Shop from "@/models/User";
import Wallet from "@/models/Wallet";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

const serialize = (data) => JSON.parse(JSON.stringify(data));

async function Checkout() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    const userId = session?.user?.id;

    const [cartData, userData, shippingMethods, walletDoc] = await Promise.all([
      Cart.findOne({ userId }).populate("items.productId"),
      User_Shop.findById(userId).select("addresses"),
      getMethods(),
      Wallet.findOne({ userId }).lean(),
      cleanupPendingOrders(),
    ]);

    return (
      <div>
        <CheckoutPage
          cartData={serialize(cartData)}
          userData={serialize(userData)}
          shippingMethods={serialize(shippingMethods)}
          walletBalance={walletDoc?.balance || 0}
        />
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

