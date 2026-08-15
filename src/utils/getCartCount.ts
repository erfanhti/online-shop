import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { cache } from "react";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";

interface CartCountResult {
  cartCount: number;
  session: Session | null;
  success?: boolean;
}

async function fetchData(): Promise<CartCountResult> {
  let session: Session | null = null;

  try {
    await connectDB();

    session = await getServerSession(authOptions);

    const userCart = await Cart.findOne({ userId: session?.user?.id });

    if (!session?.user || !userCart) {
      return { cartCount: 0, session };
    }

    const cartCount = userCart.items.reduce(
      (sum: number, item: { quantity: number }) => sum + item.quantity,
      0,
    );

    return { cartCount, session, success: true };
  } catch (error) {
    console.error("خطا در دریافت تعداد سبد خرید:", error);
    return { cartCount: 0, session: session ? session : null, success: false };
  }
}

export const getCartCount = cache(fetchData);
