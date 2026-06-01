//@ts-nocheck
"use server";

import Wishlist from "@/models/Wishlist";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";

export async function toggleWishlist(productId, userId) {
  try {
    await connectDB();

    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, products: [productId] });
      revalidatePath(`/products/${productId}`);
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
      revalidatePath(`/products/${productId}`);
      return {
        success: true,
        isFavorite: false,
        message: "محصول از لیست علاقه مندی ها حذف شد",
      };
    }

    wishlist.products.push(productId);
    await wishlist.save();
    revalidatePath(`/products/${productId}`);
    return {
      success: true,
      isFavorite: true,
      message: "محصول به لیست علاقه مندی ها اضافه شد",
    };
  } catch (error) {
    console.log("Wishlist Action Error :", error);
    return {
      success: false,
      message: "خطایی در عملیات های لیست علاقه مندی رخ داد",
    };
  }
}
