"use server";

import z from "zod";
import { couponSchema } from "@/lib/validation";
import Coupon from "@/models/Coupon";
import connectDB from "@/utils/connectDB";
import { isAuthError, isMongoDuplicateError } from "@/utils/errorHelpers";
import { requireAdmin } from "@/utils/requireAdminFn";
import { revalidatePath } from "next/cache";
import { SimpleActionResult } from "@/types/basicTypes";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

type CouponFormErrors = z.inferFlattenedErrors<
  typeof couponSchema
>["fieldErrors"];

export interface CouponActionState {
  success: boolean;
  message: string;
  errors?: CouponFormErrors;
}

interface ValidateCouponResult {
  valid: boolean;
  message?: string;
  percent?: number;
  code?: string;
}

// ---- ادمین: ساخت کوپن ----
export async function createCoupon(
  _previousState: CouponActionState,
  formData: FormData,
): Promise<CouponActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const code = formData.get("code")?.toString().toUpperCase().trim();
    const percent = Number(formData.get("percent"));
    const expiresAt = (formData.get("expiresAt") as string) || null;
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
    console.error("Coupon creation error:", error);

    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        message: "این کد تخفیف قبلاً ثبت شده است",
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
      message: "خطا در ایجاد کد تخفیف. لطفاً دوباره تلاش کنید",
    };
  }
}

// ---- ادمین: حذف کوپن ----
export async function deleteCoupon(id: string): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    await Coupon.findByIdAndDelete(id);
    revalidatePath("/panel/coupons");
    return { success: true, message: "کد تخفیف با موفقیت حذف شد" };
  } catch (error) {
    console.error("Delete Coupon Error:", error);

    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطایی در فرآیند حذف کد تخفیف رخ داد!" };
  }
}

// ---- ادمین: لیست کوپن‌ها ----
export async function getCoupons(limit: number, skip: number) {
  await connectDB();
  await requireAdmin();

  const [coupons, totalCoupons] = await Promise.all([
    Coupon.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Coupon.countDocuments(),
  ]);

  return { coupons: serialize(coupons), totalCoupons: serialize(totalCoupons) };
}

// ---- کاربر: اعتبارسنجی کوپن ----
export async function validateCoupon(
  code: string,
): Promise<ValidateCouponResult> {
  try {
    await connectDB();

    const normalizedCode = code.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalizedCode });
    if (!coupon || !coupon.isActive)
      return { valid: false, message: "کد تخفیف نامعتبر است" };
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date())
      return { valid: false, message: "کد تخفیف منقضی شده است" };
    if (coupon.maxUse && coupon.used >= coupon.maxUse)
      return { valid: false, message: "ظرفیت استفاده از این کد تمام شده" };

    return { valid: true, percent: coupon.percent, code: coupon.code };
  } catch (error) {
    console.error("Validate Coupon Error :", error);

    if (isAuthError(error)) {
      return {
        valid: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return {
      valid: false,
      message: "مشکلی در احراز کد تخفیف به وجود آمد لطفا دوباره تلاش کنید",
    };
  }
}

// ---- کاربر: ویرایش کد تخفیف ----

export async function editCoupon(
  _previousState: CouponActionState,
  formData: FormData,
): Promise<CouponActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const code = formData.get("code")?.toString().toUpperCase().trim();
    const percent = Number(formData.get("percent"));
    const expiresAt = (formData.get("expiresAt") as string) || null;
    const couponId = formData.get("id") as string;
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
    console.error("Edit Coupon Error:", error);

    if (isMongoDuplicateError(error)) {
      return {
        success: false,
        message: "این کد تخفیف قبلاً ثبت شده است",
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
      message: "خطایی در فرآیند ویرایش کد تخفیف رخ داد!",
    };
  }
}
