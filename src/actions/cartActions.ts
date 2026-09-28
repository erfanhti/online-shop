"use server";

import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

// ─────────────────────────────────────────
interface CartActionResult {
  success: boolean;
  message: string;
}

/////////////////////
//Add to Cart

export async function addToCart(productId: string): Promise<CartActionResult> {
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
    console.error("Add to Cart Error:", error);
    return {
      success: false,
      message: "مشکلی در افزودن مجصول به سبد خرید پیش آمد",
    };
  }
}

////////////////////
//Decrease Cart Item

export async function decreaseCartItem(
  productId: string,
): Promise<CartActionResult> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return { success: false, message: "لطفا ابتدا وارد شوید !" };
    }

    const userId = session.user.id;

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
    console.error("Error in decreaseCartItem :", error);
    return { success: false, message: "مشکل در کم کردن تعداد محصول" };
  }
}

///////////////////////
//Delete Cart Item

export async function deleteCartItem(
  productId: string,
): Promise<CartActionResult> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return { success: false, message: "لطفا ابتدا وارد شوید !" };
    }

    const userId = session.user.id;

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

    revalidatePath("/cart");
    revalidatePath("/");

    return { success: true, message: "محصول با موفقیت از سبد خرید حذف شد" };
  } catch (error) {
    console.error("Delete Cart Item Error:", error);
    return { success: false, message: "مشکل در حذف محصول" };
  }
}
