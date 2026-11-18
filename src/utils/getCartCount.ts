import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { cache } from "react";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";

async function fetchData(): Promise<number> {
  const session = await getServerSession(authOptions);

  try {
    await connectDB();

    const userId = session?.user?.id;
    if (!userId) {
      return 0;
    }

    const userCart = await Cart.findOne({ userId }).populate({
      path: "items.productId",
      model: "Product",
      select: "_id",
    });

    if (!userCart) {
      return 0;
    }

    const cartCount: number = userCart.items.reduce(
      (sum: number, item: { quantity: number; productId?: unknown }) =>
        item.productId ? sum + item.quantity : sum,
      0,
    );

    return cartCount;
  } catch (error) {
    console.error("Get Cart Count Error:", error);
    throw new Error("خطا در شمارش محصولات سبد خرید لطفا دوباره تلاش کنید");
  }
}

export const getCartCount = cache(fetchData);
