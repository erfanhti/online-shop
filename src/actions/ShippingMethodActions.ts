"use server";

import z from "zod";
import { shippingMethodSchema } from "@/lib/validation";
import ShippingMethod from "@/models/ShippingMethod";
import connectDB from "@/utils/connectDB";
import { requireAdmin } from "@/utils/requireAdminFn";
import { revalidatePath } from "next/cache";
import { isAuthError, isMongoDuplicateError } from "@/utils/errorHelpers";
import { SimpleActionResult } from "@/types/basicTypes";

type ShippingMethodFormErrors = z.inferFlattenedErrors<
  typeof shippingMethodSchema
>["fieldErrors"];

export interface ShippingMethodActionState {
  success: boolean;
  message: string;
  errors?: ShippingMethodFormErrors;
  actionId?: string | null;
}

// ---- ادمین: ساخت روش های ارسال ----
async function createShippingMethodInternal(
  _previousState: ShippingMethodActionState,
  formData: FormData,
): Promise<ShippingMethodActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const form = Object.fromEntries(formData.entries());

    const validateFields = shippingMethodSchema.safeParse(form);
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    await ShippingMethod.create(form);

    revalidatePath("/panel/shippingMethods");
    return { success: true, message: "روش ارسال جدید با موفقیت ساخته شد" };
  } catch (error) {
    console.error("Shipping Method creation error:", error);

    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        message: "این روش ارسال قبلاً ثبت شده است",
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
      message: "خطا در ایجاد روش ارسال. لطفاً دوباره تلاش کنید",
    };
  }
}

export async function createShippingMethod(
  previousState: ShippingMethodActionState,
  formData: FormData,
): Promise<ShippingMethodActionState> {
  const result = await createShippingMethodInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

// ---- ادمین: لیست روش های ارسال ----
export async function getMethods() {
  try {
    await connectDB();

    const methods = await ShippingMethod.find().sort({ createdAt: -1 }).lean();

    return JSON.parse(JSON.stringify(methods));
  } catch (error) {
    console.error("Get Methods Error", error);
    return {
      success: false,
      message: "خطایی در فرآیند دریافت روش های ارسال رخ داد!",
    };
  }
}

// ---- ادمین: حذف روش ارسال ----
export async function deleteShippingMethod(
  id: string,
): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    await ShippingMethod.findByIdAndDelete(id);
    revalidatePath("/panel/shippingMethods");
    return { success: true, message: "روش ارسال مورد نظر با موفقیت حذف شد" };
  } catch (error) {
    console.error("Delete Shipping Method Error", error);

    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطایی در فرآیند حذف روش ارسال رخ داد!" };
  }
}

// ---- ادمین: ویرایش روش ارسال ----
async function editShippingMethodInternal(
  _previousState: ShippingMethodActionState,
  formData: FormData,
): Promise<ShippingMethodActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const form = Object.fromEntries(formData.entries());

    const validateFields = shippingMethodSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const { value, label, price, time } = validateFields.data;

    const methodId = formData.get("id") as string;

    const method = await ShippingMethod.findByIdAndUpdate(
      methodId,
      {
        value,
        label,
        price,
        time,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!method) {
      return {
        success: false,
        message: "روش ارسال مورد نظر پیدا نشد",
      };
    }

    revalidatePath("/panel/shippingMethods");

    return {
      success: true,
      message: "روش ارسال مورد نظر با موفقیت ویرایش شد",
    };
  } catch (error) {
    console.error("Edit Shipping Method Error", error);

    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        message: "این روش ارسال قبلاً ثبت شده است",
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
      message: "خطایی در فرآیند ویرایش روش ارسال رخ داد!",
    };
  }
}

export async function editShippingMethod(
  previousState: ShippingMethodActionState,
  formData: FormData,
): Promise<ShippingMethodActionState> {
  const result = await editShippingMethodInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}
