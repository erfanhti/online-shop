"use server";

import z from "zod";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { editUserSchema } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/utils/requireAdminFn";
import type { IUser } from "@/models/User";
import { isAuthError } from "@/utils/errorHelpers";
import { SimpleActionResult } from "@/types/basicTypes";

type UserRole = IUser["role"];

type UserFormErrors = z.inferFlattenedErrors<
  typeof editUserSchema
>["fieldErrors"];

export interface UserActionState {
  success: boolean;
  message: string;
  errors?: UserFormErrors;
}

/////////////////
//Edit User

export async function editUser(
  _previousState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const userId = formData.get("id") as string;
    const newRole = formData.get("role") as UserRole;
    const name = formData.get("name") as string;

    if (newRole === "USER") {
      const adminsCount = await User_Shop.countDocuments({ role: "ADMIN" });
      const targetUser = await User_Shop.findById(userId);

      if (!targetUser)
        return { success: false, message: "کاربر مورد نظر یافت نشد!" };

      if (adminsCount <= 1 && targetUser.role === "ADMIN") {
        return {
          success: false,
          message:
            "این کاربر در حال حاظر تنها مدیر سایت است و نمیتوان نقش آن را تغییر داد",
        };
      }
    }

    const validateFields = editUserSchema.safeParse({ name });

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const updatedUser = await User_Shop.findByIdAndUpdate(
      userId,
      { $set: { name, role: newRole } },
      { new: true, runValidators: true },
    );

    if (!updatedUser)
      return { success: false, message: "محصول مورد نظر یافت نشد" };

    revalidatePath("/panel/users");

    return { success: true, message: "کاربر با موفقیت ویرایش شد" };
  } catch (error) {
    console.error("Edit User Error:", error);

    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطایی در برقرای با سرور رخ داده است !" };
  }
}

//////////////////
//Delete User

export async function deleteUser(userId: string): Promise<SimpleActionResult> {
  try {
    await connectDB();
    await requireAdmin();

    if (!userId) return { success: false, message: "آیدی محصول یافت نشد" };

    const adminsCount = await User_Shop.countDocuments({ role: "ADMIN" });
    const targetUser = await User_Shop.findById(userId);

    if (!targetUser)
      return { success: false, message: "کاربر مورد نظر یافت نشد!" };

    if (adminsCount <= 1 && targetUser.role === "ADMIN") {
      return {
        success: false,
        message:
          "این کاربر در حال حاظر تنها مدیر سایت است و نمیتوان آن را حذف کرد",
      };
    }

    await User_Shop.findByIdAndDelete(userId);

    revalidatePath("/panel/users");

    return { success: true, message: "کاربر مورد نظر با موفقیت حذف شد" };
  } catch (error) {
    console.error("Delete User Error:", error);

    if (isAuthError(error)) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطا در فرآیند حذف کاربر" };
  }
}
