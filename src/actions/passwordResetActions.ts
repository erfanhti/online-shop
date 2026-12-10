"use server";

import crypto from "crypto";
import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { hashPassword } from "@/utils/authPassword";
import { sendResetPasswordEmail } from "@/services/emailService";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation";
import z from "zod";
import { headers } from "next/headers";
import { checkRateLimit } from "@/utils/rateLimit";

type ResetPasswordFormErrors = z.inferFlattenedErrors<
  typeof resetPasswordSchema
>["fieldErrors"];

type ForgotPasswordFormErrors = z.inferFlattenedErrors<
  typeof forgotPasswordSchema
>["fieldErrors"];

export interface ForgotPasswordActionState {
  success: boolean;
  message: string;
  errors?: ForgotPasswordFormErrors;
  actionId?: string | null;
}

export interface ResetPasswordActionState {
  success: boolean;
  message: string;
  errors?: ResetPasswordFormErrors;
  expired?: boolean;
  actionId?: string | null;
}

const RESET_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // ۱۵ دقیقه

// ─────────────────────────────────────────
// مرحله ۱: درخواست لینک بازیابی
// ─────────────────────────────────────────
async function requestPasswordResetInternal(
  _previousState: ForgotPasswordActionState | null | undefined,
  formData: FormData,
): Promise<ForgotPasswordActionState> {
  try {
    const requestHeaders = await headers();
    const ip = requestHeaders.get("x-real-ip")?.trim() ||
      (process.env.NODE_ENV !== "production"
        ? requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local"
        : null);
    if (!ip) throw new Error("Request IP is unavailable");

    const ipRate = await checkRateLimit({
      scope: "password-reset-ip",
      identifier: ip,
      limit: 5,
      windowSeconds: 15 * 60,
    });
    if (!ipRate.allowed) {
      return {
        success: false,
        message: "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید",
      };
    }

    const email = formData.get("email");

    const validateFields = forgotPasswordSchema.safeParse({ email });
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const emailRate = await checkRateLimit({
      scope: "password-reset-email",
      identifier: validateFields.data.email.toLowerCase(),
      limit: 3,
      windowSeconds: 60 * 60,
    });
    if (!emailRate.allowed) {
      return {
        success: false,
        message: "اگر این ایمیل در سامانه ثبت شده باشد، لینک بازیابی برای آن ارسال می‌شود",
      };
    }

    await connectDB();

    const user = await User_Shop.findOne({
      email: validateFields.data.email,
    });

    // امنیتی: حتی اگر کاربر پیدا نشد، همان پیام موفقیت‌آمیز عمومی نمایش داده می‌شود
    // تا مشخص نشود چه ایمیل‌هایی در سیستم ثبت‌نام کرده‌اند
    if (!user) {
      return {
        success: true,
        message:
          "اگر این ایمیل در سیستم ثبت شده باشد، لینک بازیابی برای آن ارسال شد",
      };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);
    await user.save();

    await sendResetPasswordEmail(user.email, user.name, rawToken);

    return {
      success: true,
      message:
        "اگر این ایمیل در سیستم ثبت شده باشد، لینک بازیابی برای آن ارسال شد",
    };
  } catch (error) {
    console.error("requestPasswordReset error:", error);
    return {
      success: false,
      message: "خطایی در سرور رخ داد، لطفا دوباره تلاش کنید",
    };
  }
}

export async function requestPasswordReset(
  previousState: ForgotPasswordActionState | null | undefined,
  formData: FormData,
): Promise<ForgotPasswordActionState> {
  const result = await requestPasswordResetInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

// ─────────────────────────────────────────
// مرحله ۲: بررسی اعتبار توکن (برای نمایش/عدم نمایش فرم)
// ─────────────────────────────────────────
export async function verifyResetToken(
  token: string,
): Promise<{ valid: boolean }> {
  try {
    await connectDB();

    if (!token) return { valid: false };

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User_Shop.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    return { valid: !!user };
  } catch (error) {
    console.error("verifyResetToken error:", error);
    return { valid: false };
  }
}

// ─────────────────────────────────────────
// مرحله ۳: ثبت رمز عبور جدید
// ─────────────────────────────────────────
async function resetPasswordInternal(
  token: string,
  _previousState: ResetPasswordActionState | null | undefined,
  formData: FormData,
): Promise<ResetPasswordActionState> {
  try {
    await connectDB();

    if (!token) {
      return { success: false, message: "لینک بازیابی نامعتبر است" };
    }

    const form = {
      password: formData.get("password") as string,
      confirmPassword: formData.get("confirmPassword") as string,
    };

    const validateFields = resetPasswordSchema.safeParse(form);
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const hashedPassword = await hashPassword(validateFields.data.password);
    const consumedToken = await User_Shop.updateOne(
      {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      },
    );

    if (consumedToken.modifiedCount !== 1) {
      return {
        success: false,
        message: "لینک بازیابی نامعتبر یا منقضی شده است",
        expired: true,
      };
    }

    return { success: true, message: "رمز عبور شما با موفقیت تغییر یافت" };
  } catch (error) {
    console.error("resetPassword error:", error);
    return {
      success: false,
      message: "خطایی در سرور رخ داد، لطفا دوباره تلاش کنید",
    };
  }
}

export async function resetPassword(
  token: string,
  previousState: ResetPasswordActionState | null | undefined,
  formData: FormData,
): Promise<ResetPasswordActionState> {
  const result = await resetPasswordInternal(token, previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}
