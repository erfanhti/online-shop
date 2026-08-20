"use server";

import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { categorySchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import { isAuthError, isMongoDuplicateError } from "@/utils/errorHelpers";
import z from "zod";
import { requireAdmin } from "@/utils/requireAdminFn";
import { SimpleActionResult } from "@/types/basicTypes";

type CategoryFormErrors = z.inferFlattenedErrors<
  typeof categorySchema
>["fieldErrors"];

export interface CategoryActionState {
  success: boolean;
  message: string;
  errors?: CategoryFormErrors;
  existCategory?: boolean;
}

//////////////////
//Create Category

export async function addCategory(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const name = formData.get("name") as string;
    const slug = name.toString().toLowerCase().replace(/\s+/g, "-");
    const form = { name, slug };

    const validateFields = categorySchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    await Category.create(form);
    revalidatePath("/panel/category");

    return { success: true, message: "دسته بندی با موفقیت ایجاد شد" };
  } catch (error) {
    console.error("Add Category Error:", error);

    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        existCategory: true,
        message: "این دسته بندی قبلا ایجاد شده است!",
      };
    }

    if (isAuthError(error)) {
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

export async function deleteCategory(id: string): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    await Category.findByIdAndDelete(id);
    revalidatePath("/panel/category");
    return { success: true, message: "دسته بندی با موفقیت حذف شد" };
  } catch (error) {
    console.error("Delete Category Error:", error);

    if (isAuthError(error)) {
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

export async function editCategory(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const name = formData.get("name") as string;
    const slug = name.toString().toLowerCase().replace(/\s+/g, "-");
    const categoryId = formData.get("id") as string;

    const form = { name, slug };

    const validateFields = categorySchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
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

    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        message: "این دسته بندی قبلاً ثبت شده است",
      };
    }

    if (isAuthError(error)) {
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
