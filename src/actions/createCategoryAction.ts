//@ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import Category from "@/models/Category";
import { categorySchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";

async function addCategory(previousState, formData) {
  try {
    await connectDB();

    const name = formData.get("name");
    const slug = name.toString().toLowerCase().replace(/\s+/g, "-");
    const form = { name, slug };

    const validateFields = categorySchema.safeParse(form);

    if (!validateFields.success) {
      return {
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    await Category.create(form);
    revalidatePath("/panel/category");

    return { success: true, message: "دسته بندی با موفقیت ایجاد شد" };
  } catch (error) {
    if (error.code === 11000) {
      return {
        success: false,
        existCategory: true,
        message: "این دسته بندی قبلا ایجاد شده است!",
      };
    }
    return {
      success: false,
      message: "خطایی در سرور رخ داد لطفا دوباره تلاش کنید",
    };
  }
}

export { addCategory };
