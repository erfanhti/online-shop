// @ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hashPassword, comparePassword } from "@/utils/authPassword";
import { revalidatePath } from "next/cache";
import { passwordSchema, profileSchema } from "@/lib/validation";

export async function updateProfile(prevState, formData) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const form = {
      name: formData.get("name"),
      email: formData.get("email"),
    };

    const validated = profileSchema.safeParse(form);
    if (!validated.success) {
      return {
        success: false,
        errors: validated.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    // بررسی تکراری نبودن ایمیل
    const existingUser = await User_Shop.findOne({
      email: validated.data.email,
      _id: { $ne: session.user.id },
    });

    if (existingUser) {
      return {
        success: false,
        errors: { email: ["این ایمیل قبلاً توسط کاربر دیگری استفاده شده است"] },
        message: "ایمیل تکراری است",
      };
    }

    await User_Shop.findByIdAndUpdate(session.user.id, {
      name: validated.data.name,
      email: validated.data.email,
      updatedAt: new Date(),
    });

    revalidatePath("/dashboard/profile");

    return {
      success: true,
      message: "پروفایل با موفقیت بروزرسانی شد",
      updatedName: validated.data.name,
      updatedEmail: validated.data.email,
    };
  } catch (error) {
    console.error("Update profile error:", error);
    return { success: false, message: "خطا در بروزرسانی پروفایل" };
  }
}

export async function updatePassword(prevState, formData) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const form = {
      currentPassword: formData.get("currentPassword"),
      newPassword: formData.get("newPassword"),
      confirmPassword: formData.get("confirmPassword"),
    };

    const validated = passwordSchema.safeParse(form);
    if (!validated.success) {
      return {
        success: false,
        errors: validated.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const user = await User_Shop.findById(session.user.id);
    if (!user) {
      return { success: false, message: "کاربر یافت نشد" };
    }

    const isPasswordValid = await comparePassword(
      validated.data.currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      return {
        success: false,
        errors: { currentPassword: ["رمز عبور فعلی اشتباه است"] },
        message: "رمز عبور فعلی اشتباه است",
      };
    }

    const hashedPassword = await hashPassword(validated.data.newPassword);

    await User_Shop.findByIdAndUpdate(session.user.id, {
      password: hashedPassword,
      updatedAt: new Date(),
    });

    return { success: true, message: "رمز عبور با موفقیت تغییر یافت" };
  } catch (error) {
    console.error("Update password error:", error);
    return { success: false, message: "خطا در تغییر رمز عبور" };
  }
}
