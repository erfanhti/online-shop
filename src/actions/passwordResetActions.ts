//@ts-nocheck
"use server";

import crypto from "crypto";
import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { hashPassword } from "@/utils/authPassword";
import { sendResetPasswordEmail } from "@/actions/emailActions";
import { z } from "zod";

const RESET_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // ۱۵ دقیقه

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("فرمت ایمیل وارد شده صحیح نیست!"),
});

const resetPasswordSchema = z
  .object({
    password: z.string().min(5, "رمز عبور باید حداقل ۵ کاراکتر باشد"),
    confirmPassword: z.string().min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  });

// ─────────────────────────────────────────
// مرحله ۱: درخواست لینک بازیابی
// ─────────────────────────────────────────
export async function requestPasswordReset(previousState, formData) {
  try {
    await connectDB();

    const email = formData.get("email");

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

// ─────────────────────────────────────────
// مرحله ۲: بررسی اعتبار توکن (برای نمایش/عدم نمایش فرم)
// ─────────────────────────────────────────
export async function verifyResetToken(token) {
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
export async function resetPassword(token, previousState, formData) {
  try {
    await connectDB();

    if (!token) {
      return { success: false, message: "لینک بازیابی نامعتبر است" };
    }

    const form = {
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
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
