//@ts-nocheck
"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

export async function addToCart(productId) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return { success: false, message: "لطفا ابتدا وارد شوید !" };
    }

    const userId = session.user.id;

    let cart = await Cart.findOneAndUpdate(
      {
        userId,
        "items.productId": productId,
      },
      { $inc: { "items.$.quantity": 1 } },
      { new: true },
    );

    if (!cart) {
      await Cart.findOneAndUpdate(
        { userId },
        {
          $push: { items: { productId, quantity: 1 } },
        },
        { upsert: true },
      );
    }

    revalidatePath("/");
    revalidatePath("/cart");
    return {
      success: true,
      message: "محصول به سبد خرید اضافه شد",
    };
  } catch (error) {
    console.log("Error in addToCart :", error);
    return {
      success: false,
      message: "مشکلی در افزودن مجصول به سبد خرید پیش آمد",
    };
  }
}
