//@ts-nocheck
"use server";

import Wishlist from "@/models/Wishlist";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function toggleWishlist(productId, userId) {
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

      return {
        success: true,
        isFavorite: true,
        message: "محصول به لیست علاقه مندی ها اضافه شد",
      };
    }

    const isProductExist = wishlist.products.includes(productId);

    if (isProductExist) {
      wishlist.products = wishlist.products.filter(
        (id) => id.toString() !== productId,
      );
      await wishlist.save();

      revalidatePath(`/product/${productId}`);
      revalidatePath("/dashboard/favorites");

      return {
        success: true,
        isFavorite: false,
        message: "محصول از لیست علاقه مندی ها حذف شد",
      };
    }

    wishlist.products.push(productId);
    await wishlist.save();

    revalidatePath(`/product/${productId}`);
    revalidatePath("/dashboard/favorites");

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
