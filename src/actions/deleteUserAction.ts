//@ts-nocheck
"use server";

import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { revalidatePath } from "next/cache";

async function deleteUserAction(userId) {
  try {
    await connectDB();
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
    return { success: false, message: "خطا در فرآیند حذف کاربر" };
  }
}

export default deleteUserAction;
