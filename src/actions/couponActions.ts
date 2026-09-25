"use server";

import z from "zod";
import { couponSchema } from "@/lib/validation";
import Coupon from "@/models/Coupon";
import connectDB from "@/utils/connectDB";
import { isAuthError, isMongoDuplicateError } from "@/utils/errorHelpers";
import { requireAdmin } from "@/utils/requireAdminFn";
import { revalidatePath } from "next/cache";
import { SimpleActionResult } from "@/types/basicTypes";
import { Types } from "mongoose";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

type CouponFormErrors = z.inferFlattenedErrors<
  typeof couponSchema
>["fieldErrors"];

export interface CouponActionState {
  success: boolean;
  message: string;
  errors?: CouponFormErrors;
  actionId?: string | null;
}

interface ValidateCouponResult {
  valid: boolean;
  message?: string;
  type?: "percentage" | "free_shipping";
  percent?: number;
  code?: string;
}

// ---- ادمین: ساخت کوپن ----
async function createCouponInternal(
  _previousState: CouponActionState,
  formData: FormData,
): Promise<CouponActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const code = formData.get("code")?.toString().toUpperCase().trim();
    const type = formData.get("type")?.toString() || "percentage";
    const percent = type === "free_shipping" ? 1 : formData.get("percent");
    const expiresAt = (formData.get("expiresAt") as string) || null;
    const maxUse = formData.get("maxUse")
      ? Number(formData.get("maxUse"))
      : null;

    const validateFields = couponSchema.safeParse({
      code,
      type,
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

    const {
      code: validatedCode,
      type: validatedType,
      percent: validatedPercent,
      maxUse: validatedMaxUse,
    } = validateFields.data;
    await Coupon.create({
      code: validatedCode,
      type: validatedType,
      percent: validatedPercent,
      maxUse: validatedMaxUse ?? null,
      expiresAt,
    });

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

export async function createCoupon(
  previousState: CouponActionState,
  formData: FormData,
): Promise<CouponActionState> {
  const result = await createCouponInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

// ---- ادمین: حذف کوپن ----
export async function deleteCoupon(id: string): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, message: "شناسه کوپن نامعتبر است" };
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return { success: false, message: "کوپن موردنظر پیدا نشد" };
    }

    await coupon.deleteOne();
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

export async function toggleCouponStatus(
  id: string,
  isActive: boolean,
): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();
    if (!Types.ObjectId.isValid(id)) {
      return { success: false, message: "شناسه کوپن نامعتبر است" };
    }
    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      { new: true, runValidators: true },
    );
    if (!coupon) return { success: false, message: "کوپن موردنظر پیدا نشد" };
    revalidatePath("/panel/coupons");
    return {
      success: true,
      message: isActive ? "کوپن فعال شد" : "کوپن غیرفعال شد",
    };
  } catch (error) {
    console.error("Toggle Coupon Status Error:", error);
    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }
    return { success: false, message: "تغییر وضعیت کوپن انجام نشد" };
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

    return {
      valid: true,
      type: coupon.type ?? "percentage",
      percent: coupon.percent,
      code: coupon.code,
    };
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

async function editCouponInternal(
  _previousState: CouponActionState,
  formData: FormData,
): Promise<CouponActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const code = formData.get("code")?.toString().toUpperCase().trim();
    const type = formData.get("type")?.toString() || "percentage";
    const percent = type === "free_shipping" ? 1 : formData.get("percent");
    const expiresAt = (formData.get("expiresAt") as string) || null;
    const couponId = formData.get("id") as string;
    const maxUse = formData.get("maxUse")
      ? Number(formData.get("maxUse"))
      : null;

    const validateFields = couponSchema.safeParse({
      code,
      type,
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

    if (!Types.ObjectId.isValid(couponId)) {
      return { success: false, message: "شناسه کوپن نامعتبر است" };
    }

    const existingCoupon =
      await Coupon.findById(couponId).select("type percent used");
    if (!existingCoupon) {
      return { success: false, message: "کوپن موردنظر پیدا نشد" };
    }

    if (
      existingCoupon.used > 0 &&
      (existingCoupon.type !== validateFields.data.type ||
        existingCoupon.percent !== validateFields.data.percent)
    ) {
      return {
        success: false,
        message: "نوع و درصد کوپن استفاده‌شده قابل تغییر نیست",
      };
    }

    const coupon = await Coupon.findByIdAndUpdate(
      couponId,
      {
        code: validateFields.data.code,
        type: validateFields.data.type,
        percent: validateFields.data.percent,
        maxUse: validateFields.data.maxUse ?? null,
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

export async function editCoupon(
  previousState: CouponActionState,
  formData: FormData,
): Promise<CouponActionState> {
  const result = await editCouponInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}
