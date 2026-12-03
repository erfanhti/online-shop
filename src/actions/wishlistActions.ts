"use server";

import Wishlist from "@/models/Wishlist";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "mongoose";

// ─────────────────────────────────────────
interface ProductActionState {
  success: boolean;
  message: string;
  isFavorite?: boolean;
}

// ─────────────────────────────────────────

export async function toggleWishlist(
  productId: string,
  userId: string,
): Promise<ProductActionState> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id)
      return { success: false, message: "لطفا ابتدا وارد شوید" };

    if (userId !== session?.user?.id)
      return {
        success: false,
        message: "شما دسترسی لازم برای انجام این عملیات را ندارید",
      };

    let wishlist = await Wishlist.findOne({ userId: session?.user?.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: session?.user?.id,
        products: [productId],
      });

      revalidatePath(`/product/${productId}`);
      revalidatePath("/dashboard/favorites");
      revalidatePath("/dashboard");

      return {
        success: true,
        isFavorite: true,
        message: "محصول به لیست علاقه مندی ها اضافه شد",
      };
    }

    const isProductExist = wishlist.products.some(
      (id: mongoose.Types.ObjectId) => id.toString() === productId,
    );

    if (isProductExist) {
      wishlist.products = wishlist.products.filter(
        (id: mongoose.Types.ObjectId) => id.toString() !== productId,
      );

      await wishlist.save();

      revalidatePath(`/product/${productId}`);
      revalidatePath("/dashboard/favorites");
      revalidatePath("/dashboard");

      return {
        success: true,
        isFavorite: false,
        message: "محصول از لیست علاقه مندی ها حذف شد",
      };
    }

    wishlist.products.push(new mongoose.Types.ObjectId(productId));
    await wishlist.save();

    revalidatePath(`/product/${productId}`);
    revalidatePath("/dashboard/favorites");
    revalidatePath("/dashboard");

    return {
      success: true,
      isFavorite: true,
      message: "محصول به لیست علاقه مندی ها اضافه شد",
    };
  } catch (error) {
    console.error("Toggle Wishlist Error:", error);
    return {
      success: false,
      message: "خطایی در عملیات های لیست علاقه مندی رخ داد",
    };
  }
}
