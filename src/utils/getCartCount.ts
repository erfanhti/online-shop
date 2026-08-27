import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { cache } from "react";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";

async function fetchData(): Promise<number> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId) {
      return 0;
    }

    const userCart = await Cart.findOne({ userId });

    if (!userCart) {
      return 0;
    }

    const cartCount: number = userCart.items.reduce(
      (sum: number, item: { quantity: number }) => sum + item.quantity,
      0,
    );

    return cartCount;
  } catch (error) {
    console.error("Get Cart Count Error:", error);
    throw new Error(
      "خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید",
    );
  }
}

export const getCartCount = cache(fetchData);
