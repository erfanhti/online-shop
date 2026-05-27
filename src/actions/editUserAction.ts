//@ts-nocheck
"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { editUserSchema } from "@/lib/validation";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

async function editUser(previousState, formData) {
  try {
    await connectDB();

    const userId = formData.get("id");
    const newRole = formData.get("role");
    const name = formData.get("name");

    const session = await getServerSession(authOptions);
    const user = await User_Shop.findOne({ email: session.user.email });

    if (!session || user.role !== "ADMIN") {
      return {
        success: false,
        message: "شما دسترسی لازم برای انجام این عملیات را ندارید",
      };
    }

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

    const validateFields = editUserSchema.safeParse({name});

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
    console.log(error);
    return { success: false, message: "خطایی در برقرای با سرور رخ داده است !" };
  }
}

export default editUser;
