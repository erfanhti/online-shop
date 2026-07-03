//@ts-nocheck
"use server";

import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { categorySchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session?.user?.role !== "ADMIN") {
    const error = new Error("شما دسترسی لازم برای این عملیات را ندارید");
    error.isAuthError = true;
    throw error;
  }
}

//////////////////
//Create Category

export async function addCategory(previousState, formData) {
  try {
    await connectDB();
    await requireAdmin();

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
    console.error("Add Category Error:", error);

    if (error.code === 11000) {
      return {
        success: false,
        existCategory: true,
        message: "این دسته بندی قبلا ایجاد شده است!",
      };
    }

    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return {
      success: false,
      message: "خطایی در سرور رخ داد لطفا دوباره تلاش کنید",
    };
  }
}

//////////////////
//Delete Category

export async function deleteCategory(id) {
  try {
    await connectDB();
    await requireAdmin();

    await Category.findByIdAndDelete(id);
    revalidatePath("/panel/category");
    return { success: true, message: "دسته بندی با موفقیت حذف شد" };
  } catch (error) {
    console.error("Delete Category Error:", error);

    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطایی در فرآیند حذف دسته بندی رخ داد!" };
  }
}

//////////////////
//Edit Category

export async function editCategory(previousState, formData) {
  try {
    await connectDB();
    await requireAdmin();

    const name = formData.get("name");
    const slug = name.toString().toLowerCase().replace(/\s+/g, "-");
    const categoryId = formData.get("id");

    const form = { name, slug };

    const validateFields = categorySchema.safeParse(form);

    if (!validateFields.success) {
      return {
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const category = await Category.findByIdAndUpdate(
      categoryId,
      {
        name,
        slug,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!category)
      return { success: false, message: "دسته بندی مورد نظر پیدا نشد" };

    revalidatePath("/panel/category");

    return {
      success: true,
      message: "دستخ بندی مورد نظر با موفقیت ویرایش شد",
    };
  } catch (error) {
    console.error("Edit Category Error:", error);

    if (error.code === 11000) {
      return {
        success: false,
        message: "این دسته بندی قبلاً ثبت شده است",
      };
    }

    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return {
      success: false,
      message: "خطایی در فرآیند ویرایش دسته بندی رخ داد!",
    };
  }
}
