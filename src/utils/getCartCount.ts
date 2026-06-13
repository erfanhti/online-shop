//@ts-nocheck
//getCartCount.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { cache } from "react";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";

async function fetchData() {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    const userCart = await Cart.findOne({ userId: session?.user?.id });

    if (!session?.user || !userCart) {
      return { cartCount: 0, session };
    }

    const cartCount = userCart.items.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    return { cartCount, session, success: true };
  } catch (error) {
    console.error("خطا در دریافت تعداد سبد خرید:", error);
    return { cartCount: 0, session: session ? session : null, success: false };
  }
}

export const getCartCount = cache(fetchData);
