//@ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import Cart from "@/models/Cart";
import { revalidatePath } from "next/cache";

export async function decreaseCartItem(productId) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return { success: false, message: "لطفا ابتدا وارد شوید !" };
    }

    const userId = session?.user?.id;

    let userCart = await Cart.findOneAndUpdate(
      {
        userId,
        items: {
          $elemMatch: {
            productId: productId,
            quantity: { $gt: 1 },
          },
        },
      },
      { $inc: { "items.$.quantity": -1 } },
      { new: true },
    );

    if (!userCart) {
      await Cart.findOneAndUpdate(
        {
          userId,
          "items.productId": productId,
        },
        {
          $pull: { items: { productId } },
        },
        {
          new: true,
        },
      );
    }

    revalidatePath("/");
    revalidatePath("/cart");

    return { success: true, message: "تعداد کم شد" };
  } catch (error) {
    console.log("Error in decreaseCartItem :", error);
    return { success: false, message: "مشکل در کم کردن تعداد محصول" };
  }
}

///////////////////////////////////////
///////////////////////////////////////
///////////////////////////////////////

export async function deleteCartItem(productId) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return { success: false, message: "لطفا ابتدا وارد شوید !" };
    }

    const userId = session?.user?.id;

    const userCart = await Cart.findOneAndUpdate(
      {
        userId,
        "items.productId": productId,
      },
      {
        $pull: { items: { productId } },
      },
      {
        new: true,
      },
    );

    revalidatePath("/cart");
    revalidatePath("/");

    return { success: true, message: "محصول با موفقیت حذف شد" };
  } catch (error) {
    console.log("Error in deleteCartItem :", error);
    return { success: false, message: "مشکل در حذف محصول" };
  }
}
