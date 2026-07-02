//@ts-nocheck

"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { couponSchema } from "@/lib/validation";
import Coupon from "@/models/Coupon";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

// بررسی ادمین بودن
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN")
    throw new Error("دسترسی غیرمجاز");
}

// ---- ادمین: ساخت کوپن ----
export async function createCoupon(previousState, formData) {
  try {
    await requireAdmin();
    await connectDB();

    const code = formData.get("code")?.toString().toUpperCase().trim();
    const percent = +formData.get("percent");
    const expiresAt = formData.get("expiresAt") || null;
    const maxUse = formData.get("maxUse")
      ? Number(formData.get("maxUse"))
      : null;

    const validateFields = couponSchema.safeParse({
      code,
      percent,
      maxUse,
      expiresAt,
    });
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    await Coupon.create({ code, percent, maxUse, expiresAt });

    revalidatePath("/panel/coupons");
    return { success: true, message: `کد "${code}" با موفقیت ساخته شد` };
  } catch (error) {
    if (error.code === 11000) {
      return {
        success: false,
        message: "این کد تخفیف قبلاً ثبت شده است",
      };
    }
    console.error("Coupon creation error:", error);
    return {
      success: false,
      message: "خطا در ایجاد کد تخفیف. لطفاً دوباره تلاش کنید",
    };
  }
}

// ---- ادمین: حذف کوپن ----
export async function deleteCoupon(id) {
  try {
    await connectDB();
    await requireAdmin();

    await Coupon.findByIdAndDelete(id);
    revalidatePath("/panel/coupons");
    return { success: true, message: "کد تخفیف با موفقیت حذف شد" };
  } catch (error) {
    console.log("Delete Coupon Error:", error);
    return { success: false, message: "خطایی در فرآیند حذف کد تخفیف رخ داد!" };
  }
}

// ---- ادمین: لیست کوپن‌ها ----
export async function getCoupons() {
  await connectDB();
  await requireAdmin();

  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(coupons));
}

// ---- کاربر: اعتبارسنجی کوپن ----
export async function validateCoupon(code) {
  try {
    await connectDB();

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (!coupon || !coupon.isActive)
      return { valid: false, message: "کد تخفیف نامعتبر است" };
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date())
      return { valid: false, message: "کد تخفیف منقضی شده است" };
    if (coupon.maxUse && coupon.used >= coupon.maxUse)
      return { valid: false, message: "ظرفیت استفاده از این کد تمام شده" };

    return { valid: true, percent: coupon.percent, code: coupon.code };
  } catch (error) {
    console.log("Validate Coupon Error :", error);
    return {
      valid: false,
      message: "مشکلی در احراز کد تخفیف به وجود آمد لطفا دوباره تلاش کنید",
    };
  }
}

// ---- کاربر: ویرایش کد تخفیف ----

export async function editCoupon(previousState, formData) {
  try {
    await connectDB();
    await requireAdmin();

    const code = formData.get("code")?.toString().toUpperCase().trim();
    const percent = +formData.get("percent");
    const expiresAt = formData.get("expiresAt") || null;
    const couponId = formData.get("id");
    const maxUse = formData.get("maxUse")
      ? Number(formData.get("maxUse"))
      : null;

    const validateFields = couponSchema.safeParse({
      code,
      percent,
      maxUse,
      expiresAt,
    });
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const coupon = await Coupon.findByIdAndUpdate(
      couponId,
      {
        code,
        percent,
        maxUse,
        expiresAt,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!coupon) {
      return {
        success: false,
        message: "کد تخفیف مورد نظر پیدا نشد",
      };
    }

    revalidatePath("/panel/coupons");

    return {
      success: true,
      message: " کد تخفیف مورد نظر با موفقیت ویرایش شد",
    };
  } catch (error) {
    if (error.code === 11000) {
      return {
        success: false,
        message: "این کد تخفیف قبلاً ثبت شده است",
      };
    }

    console.error(error);
    return {
      success: false,
      message: "خطایی در فرآیند ویرایش کد تخفیف رخ داد!",
    };
  }
}
