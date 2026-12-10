"use server";

import connectDB from "@/utils/connectDB";
import Product from "@/models/Product";
import { productSchema } from "@/lib/validation";
import { randomNumber } from "@/utils/replaceNumbers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/utils/requireAdminFn";
import z from "zod";
import { isAuthError, isMongoDuplicateError } from "@/utils/errorHelpers";
import { SimpleActionResult } from "@/types/basicTypes";

// ─────────────────────────────────────────
type ProductFormErrors = z.inferFlattenedErrors<
  typeof productSchema
>["fieldErrors"];

export interface ProductActionState {
  success: boolean;
  message: string;
  errors?: ProductFormErrors;
  existProduct?: boolean;
  actionId?: string | null;
}

// ─────────────────────────────────────────

//////////////////////
//Create Product

async function addProductInternal(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const urls = formData.getAll("url") as string[];
    const images = urls
      .map((url) => ({ url: url.trim() }))
      .filter((i) => i.url !== "");

    const keys = formData.getAll("key") as string[];
    const values = formData.getAll("value") as string[];
    const specs = keys
      .map((key, index) => ({
        key: key.trim(),
        value: values[index]?.trim() ?? "",
      }))
      .filter((i) => i.key !== "");

    const isActive = (): boolean | undefined => {
      const activeStatus = formData.get("isActive");
      if (activeStatus === "true") return true;
      if (activeStatus === "false") return false;
    };

    const form = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Number(formData.get("price")),
      discount: Number(formData.get("discount")) || 0,
      discountDurationHours: Number(formData.get("discountDurationHours")) || 0,
      category: formData.get("category") as string,
      brand: formData.get("brand") as string,
      stock: Number(formData.get("stock")),
      sku: randomNumber(),
      isActive: isActive(),
      rating: 0,
      images,
      specs,
      userId,
    };

    const validateFields = productSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const { discountDurationHours, ...productData } = validateFields.data;
    await Product.create({
      ...productData,
      sku: form.sku,
      userId,
      discountEndsAt:
        productData.discount > 0 && discountDurationHours > 0
          ? new Date(Date.now() + discountDurationHours * 60 * 60 * 1000)
          : null,
      discountDurationHours:
        productData.discount > 0 && discountDurationHours > 0
          ? discountDurationHours
          : null,
    });

    revalidatePath("/panel/products");

    return { success: true, message: "محصول با موفقیت ایجاد شد" };
  } catch (error) {
    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        existProduct: true,
        message: "قبلا یک محصول با این اسم ثبت شده است",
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
      message: "خطایی در پروسه ایجاد محصول در سرور رخ داد",
    };
  }
}

export async function addProduct(
  previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const result = await addProductInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

//////////////////////
//Delete Product

export async function deleteProduct(id: string): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    if (!id) return { success: false, message: "آیدی محصول یافت نشد" };

    await Product.findByIdAndDelete(id);

    revalidatePath("/panel/products");

    return { success: true, message: "محصول مورد نظر با موفقیت حذف شد" };
  } catch (error) {
    console.error("deleteProduct error:", error);
    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }
    return { success: false, message: "خطا در فرآیند حذف محصول" };
  }
}

/////////////////
//Edit Product

async function editProductInternal(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const urls = formData.getAll("url") as string[];
    const images = urls
      .map((url) => ({ url: url.trim() }))
      .filter((i) => i.url !== "");

    const keys = formData.getAll("key") as string[];
    const values = formData.getAll("value") as string[];
    const specs = keys
      .map((key, index) => ({
        key: key.trim(),
        value: values[index]?.trim() ?? "",
      }))
      .filter((i) => i.key !== "");

    const isActive = (): boolean | undefined => {
      const activeStatus = formData.get("isActive");
      if (activeStatus === "true") return true;
      if (activeStatus === "false") return false;
    };

    const productId = formData.get("id") as string;

    const form = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Number(formData.get("price")),
      discount: Number(formData.get("discount")) || 0,
      discountDurationHours: Number(formData.get("discountDurationHours")) || 0,
      category: formData.get("category") as string,
      brand: formData.get("brand") as string,
      stock: Number(formData.get("stock")),
      isActive: isActive(),
      images,
      specs,
    };

    const validateFields = productSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const { discountDurationHours, ...productData } = validateFields.data;
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        $set: {
          ...productData,
          discountEndsAt:
            productData.discount > 0 && discountDurationHours > 0
              ? new Date(Date.now() + discountDurationHours * 60 * 60 * 1000)
              : null,
          discountDurationHours:
            productData.discount > 0 && discountDurationHours > 0
              ? discountDurationHours
              : null,
        },
      },
      { new: true, runValidators: true },
    );

    if (!updatedProduct)
      return { success: false, message: "محصول مورد نظر یافت نشد" };

    revalidatePath("/panel/products");

    return { success: true, message: "محصول با موفقیت ویرایش شد" };
  } catch (error) {
    console.log("Edit Product Error:", error);
    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }
    return { success: false, message: "خطایی در برقرای با سرور رخ داده است !" };
  }
}

export async function editProduct(
  previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const result = await editProductInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}
