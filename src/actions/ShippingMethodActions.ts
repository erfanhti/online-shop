//@ts-nocheck
"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { shippingMethodSchema } from "@/lib/validation";
import ShippingMethod from "@/models/ShippingMethod";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session?.user?.role !== "ADMIN") {
    const error = new Error("شما دسترسی لازم برای این عملیات را ندارید");
    error.isAuthError = true;
    throw error;
  }
}

// ---- ادمین: ساخت روش های ارسال ----
export async function createShippingMethod(previousState, formData) {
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

    const shippingMethod = await ShippingMethod.create(form);

    revalidatePath("/panel/shippingMethods");
    return { success: true, message: "روش ارسال جدید با موفقیت ساخته شد" };
  } catch (error) {
    console.error("Shipping Method creation error:", error);

    if (error.code === 11000) {
      return {
        success: false,
        message: "این روش ارسال قبلاً ثبت شده است",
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
      message: "خطا در ایجاد روش ارسال. لطفاً دوباره تلاش کنید",
    };
  }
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
export async function deleteShippingMethod(id) {
  try {
    await connectDB();
    await requireAdmin();

    await ShippingMethod.findByIdAndDelete(id);
    revalidatePath("/panel/shippingMethods");
    return { success: true, message: "روش ارسال مورد نظر با موفقیت حذف شد" };
  } catch (error) {
    console.error("Delete Shipping Method Error", error);

    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطایی در فرآیند حذف روش ارسال رخ داد!" };
  }
}

// ---- ادمین: ویرایش روش ارسال ----
export async function editShippingMethod(previousState, formData) {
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

    const methodId = formData.get("id");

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

    if (error.code === 11000) {
      return {
        success: false,
        message: "این روش ارسال قبلاً ثبت شده است",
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
      message: "خطایی در فرآیند ویرایش روش ارسال رخ داد!",
    };
  }
}
