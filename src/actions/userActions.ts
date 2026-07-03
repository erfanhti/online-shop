//@ts-nocheck
"use server";

import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { editUserSchema } from "@/lib/validation";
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

/////////////////
//Edit User

export async function editUser(previousState, formData) {
  try {
    await connectDB();
    await requireAdmin();

    const userId = formData.get("id");
    const newRole = formData.get("role");
    const name = formData.get("name");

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

    if (error.isAuthError) {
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

export async function deleteUser(userId) {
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

    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return { success: false, message: "خطا در فرآیند حذف کاربر" };
  }
}
