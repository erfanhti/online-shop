//@ts-nocheck
"use server";

import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";

async function deleteCategoryAction(id) {
  try {
    await connectDB();

    await Category.findByIdAndDelete(id);
    revalidatePath("/panel/category");
    return { success: true, message: "دسته بندی با موفقیت حذف شد" };
  } catch (error) {
    console.log(error);
    return { success: false, message: "خطایی در فرآیند حذف دسته بندی رخ داد!" };
  }
}

export default deleteCategoryAction;
