"use server";

import crypto from "crypto";
import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { hashPassword } from "@/utils/authPassword";
import { sendResetPasswordEmail } from "@/actions/emailActions";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation";
import z from "zod";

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
    await connectDB();

    const email = formData.get("email") as string;

    const validateFields = forgotPasswordSchema.safeParse({ email });
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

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

    const user = await User_Shop.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return {
        success: false,
        message: "لینک بازیابی نامعتبر یا منقضی شده است",
        expired: true,
      };
    }

    const hashedPassword = await hashPassword(validateFields.data.password);

    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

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
