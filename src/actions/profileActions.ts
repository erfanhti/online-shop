// @ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hashPassword, comparePassword } from "@/utils/authPassword";
import { revalidatePath } from "next/cache";
import { passwordSchema, profileSchema, addressSchema } from "@/lib/validation";

async function getCurrentUserId() {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

function unauthenticated() {
  return {
    success: false,
    message: "ابتدا وارد حساب کاربری خود شوید",
  };
}

export async function updateProfile(prevState, formData) {
  try {
    await connectDB();

    const userId = await getCurrentUserId();

    if (!userId) return unauthenticated();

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
      _id: { $ne: userId },
    });

    if (existingUser) {
      return {
        success: false,
        errors: { email: ["این ایمیل قبلاً توسط کاربر دیگری استفاده شده است"] },
        message: "ایمیل تکراری است",
      };
    }

    await User_Shop.findByIdAndUpdate(userId, {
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

    const userId = await getCurrentUserId();

    if (!userId) return unauthenticated();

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

    const user = await User_Shop.findById(userId);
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

    await User_Shop.findByIdAndUpdate(userId, {
      password: hashedPassword,
      updatedAt: new Date(),
    });

    return { success: true, message: "رمز عبور با موفقیت تغییر یافت" };
  } catch (error) {
    console.error("Update password error:", error);
    return { success: false, message: "خطا در تغییر رمز عبور" };
  }
}

///////////////////////////////////
///////////////////////////////////

// افزودن آدرس جدید
export async function addAddress(prevState, formData) {
  try {
    await connectDB();

    const userId = await getCurrentUserId();

    if (!userId) return unauthenticated();

    const validated = addressSchema.safeParse({
      title: formData.get("title"),
      province: formData.get("province"),
      city: formData.get("city"),
      fullAddress: formData.get("fullAddress"),
      postalCode: formData.get("postalCode"),
      phoneNumber: formData.get("phoneNumber"),
    });

    if (!validated.success) {
      return {
        success: false,
        errors: validated.error.flatten().fieldErrors,
        message: "اطلاعات وارد شده صحیح نیست",
      };
    }

    const user = await User_Shop.findById(userId).select("addresses");
    if (!user) throw new Error("کاربر یافت نشد");

    const isFirstAddress = user.addresses.length === 0;
    user.addresses.push({ ...validated.data, isDefault: isFirstAddress });

    await user.save();
    
    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/address");

    return { success: true, message: "آدرس جدید با موفقیت اضافه شد" };
  } catch (error) {
    console.error("addAddress error:", error);
    return {
      success: false,
      message: "خطایی در افزودن آدرس رخ داد",
    };
  }
}

// ویرایش آدرس موجود
export async function updateAddress(prevState, formData) {
  try {
    await connectDB();
    const userId = await getCurrentUserId();

    if (!userId) return unauthenticated();

    const addressId = formData.get("addressId");
    if (!addressId) throw new Error("شناسه آدرس نامعتبر است");

    const validated = addressSchema.safeParse({
      title: formData.get("title"),
      province: formData.get("province"),
      city: formData.get("city"),
      fullAddress: formData.get("fullAddress"),
      postalCode: formData.get("postalCode"),
      phoneNumber: formData.get("phoneNumber"),
    });

    if (!validated.success) {
      return {
        success: false,
        errors: validated.error.flatten().fieldErrors,
        message: "اطلاعات وارد شده صحیح نیست",
      };
    }

    const user = await User_Shop.findById(userId).select("addresses");
    if (!user) throw new Error("کاربر یافت نشد");

    const address = user.addresses.id(addressId);
    if (!address) throw new Error("آدرس مورد نظر یافت نشد");

    Object.assign(address, validated.data);
    await user.save();

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/address");

    return { success: true, message: "آدرس با موفقیت ویرایش شد" };
  } catch (error) {
    console.error("updateAddress error:", error);
    return {
      success: false,
      message: "خطایی در ویرایش آدرس رخ داد",
    };
  }
}

// حذف آدرس
export async function deleteAddress(addressId) {
  try {
    await connectDB();
    const userId = await getCurrentUserId();

    if (!userId) return unauthenticated();

    const user = await User_Shop.findById(userId).select("addresses");
    if (!user) {
      throw new Error("کاربر یافت نشد");
    }

    const address = user.addresses.find(
      (ad) => ad._id.toString() === addressId,
    );

    if (!address) throw new Error("آدرس مورد نظر یافت نشد");

    const wasDefault = address.isDefault;
    user.addresses.pull({ _id: addressId });

    // اگر آدرس حذف‌شده پیش‌فرض بود، اولین آدرس باقی‌مانده پیش‌فرض می‌شود
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }
    await user.save();

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/address");

    return { success: true, message: "آدرس با موفقیت حذف شد" };
  } catch (error) {
    console.error("deleteAddress error:", error);
    return {
      success: false,
      message: "خطایی در حذف آدرس رخ داد",
    };
  }
}

// تنظیم آدرس به‌عنوان پیش‌فرض (بقیه به‌صورت خودکار غیرفعال می‌شوند)
export async function setDefaultAddress(addressId) {
  try {
    await connectDB();
    const userId = await getCurrentUserId();

    if (!userId) return unauthenticated();

    const user = await User_Shop.findById(userId).select("addresses");
    if (!user) throw new Error("کاربر یافت نشد");

    user.addresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === addressId;
    });

    await user.save();

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/address");

    return { success: true, message: "آدرس پیش‌فرض با موفقیت تغییر کرد" };
  } catch (error) {
    console.error("setDefaultAddress error:", error);
    return {
      success: false,
      message: "خطایی در تنظیم آدرس پیش‌فرض رخ داد",
    };
  }
}
