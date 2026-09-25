"use server";

import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { categorySchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import { isAuthError, isMongoDuplicateError } from "@/utils/errorHelpers";
import z from "zod";
import { Types } from "mongoose";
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
  actionId?: string | null;
}

//////////////////
//Create Category
async function addCategoryInternal(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const name = formData.get("name") as string;

    const slug = name.toString().toLowerCase().replace(/\s+/g, "-");

    const parentIdValue = formData.get("parentId");

    const parentId =
      typeof parentIdValue === "string" && parentIdValue ? parentIdValue : null;

    const form = {
      name,
      slug,
      parentId,
    };

    const validateFields = categorySchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    if (parentId && !Types.ObjectId.isValid(parentId)) {
      return {
        success: false,
        message: "دسته والد نامعتبر است",
      };
    }

    if (parentId && !(await Category.exists({ _id: parentId }))) {
      return {
        success: false,
        message: "دسته والد پیدا نشد",
      };
    }

    await Category.create(form);

    revalidatePath("/panel/category");

    return {
      success: true,
      message: "دسته بندی با موفقیت ایجاد شد",
    };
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

export async function addCategory(
  previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const result = await addCategoryInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

//////////////////
//Delete Category

export async function deleteCategory(id: string): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, message: "شناسه دسته‌بندی نامعتبر است" };
    }
    const hasProducts = await Product.exists({ category: id });
    const hasChildren = await Category.exists({ parentId: id });
    if (hasProducts || hasChildren) {
      return {
        success: false,
        message: hasChildren
          ? "این دسته زیرمجموعه دارد و قابل حذف نیست"
          : "این دسته محصول دارد و قابل حذف نیست",
      };
    }
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted)
      return { success: false, message: "دسته‌بندی مورد نظر پیدا نشد" };
    revalidatePath("/panel/category");
    revalidatePath("/api/categories");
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

async function editCategoryInternal(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const name = formData.get("name") as string;
    const slug = name.toString().toLowerCase().replace(/\s+/g, "-");
    const categoryId = formData.get("id") as string;
    const parentIdValue = formData.get("parentId");
    const parentId =
      typeof parentIdValue === "string" && parentIdValue ? parentIdValue : null;

    const form = { name, slug, parentId };

    const validateFields = categorySchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    if (!Types.ObjectId.isValid(categoryId)) {
      return { success: false, message: "دسته‌بندی مورد نظر نامعتبر است" };
    }
    if (parentId && !Types.ObjectId.isValid(parentId)) {
      return { success: false, message: "دسته والد نامعتبر است" };
    }
    if (parentId === categoryId) {
      return { success: false, message: "یک دسته نمی‌تواند والد خودش باشد" };
    }
    if (parentId && !(await Category.exists({ _id: parentId }))) {
      return { success: false, message: "دسته والد پیدا نشد" };
    }

    let ancestorId = parentId;
    const visitedAncestorIds = new Set<string>();
    while (ancestorId) {
      if (visitedAncestorIds.has(ancestorId)) {
        return {
          success: false,
          message: "ساختار دسته‌بندی فعلی دارای چرخه است و قابل ویرایش نیست",
        };
      }
      visitedAncestorIds.add(ancestorId);

      if (ancestorId === categoryId) {
        return {
          success: false,
          message: "ایجاد چرخه در ساختار دسته‌بندی مجاز نیست",
        };
      }
      const ancestor = await Category.findById(ancestorId)
        .select("parentId")
        .lean();
      ancestorId = ancestor?.parentId ? String(ancestor.parentId) : null;
    }

    const category = await Category.findByIdAndUpdate(
      categoryId,
      {
        name,
        slug,
        parentId,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!category)
      return { success: false, message: "دسته بندی مورد نظر پیدا نشد" };

    revalidatePath("/panel/category");
    revalidatePath("/api/categories");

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

export async function editCategory(
  previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const result = await editCategoryInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}
