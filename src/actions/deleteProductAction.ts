//@ts-nocheck
"use server";

import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";

async function deleteProductAction(id) {
  try {
    await connectDB();
    if (!id) return { success: false, message: "آیدی محصول یافت نشد" };

    await Product.findByIdAndDelete(id);

    revalidatePath("/panel/products");

    return { success: true, message: "محصول مورد نظر با موفقیت حذف شد" };
  } catch (error) {
    return { success: false, message: "خطا در فرآیند حذف محصول" };
  }
}

export default deleteProductAction;
