//@ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import Product from "@/models/Product";
import { productSchema } from "@/lib/validation";
import { randomNumber } from "@/utils/replaceNumbers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session?.user?.role !== "ADMIN") {
    const error = new Error("شما دسترسی لازم برای این عملیات را ندارید");
    error.isAuthError = true;
    throw error;
  }
}
//////////////////////
//Create Product

export async function addProduct(previousState, formData) {
  try {
    await connectDB();
    await requireAdmin();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const urls = formData.getAll("url");
    const images = urls
      .map((url) => ({ url: url.trim() }))
      .filter((i) => i.url !== "");

    const keys = formData.getAll("key");
    const values = formData.getAll("value");
    const specs = keys
      .map((key, index) => ({
        key: key.trim(),
        value: values[index]?.trim(),
      }))
      .filter((i) => i.key !== "");

    const isActive = () => {
      const activeStatus = formData.get("isActive");
      if (activeStatus === "true") return true;
      if (activeStatus === "false") return false;
    };

    const form = {
      name: formData.get("name"),
      description: formData.get("description"),
      price: +formData.get("price"),
      discount: +formData.get("discount") || 0,
      category: formData.get("category"),
      brand: formData.get("brand"),
      stock: +formData.get("stock"),
      sku: randomNumber(),
      isActive: isActive(),
      rating: 0,
      images: images,
      specs: specs,
      userId,
    };

    const validateFields = productSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    await Product.create(form);

    revalidatePath("/panel/products");

    return { success: true, message: "محصول با موفقیت ایجاد شد" };
  } catch (error) {
    if (error.code === 11000) {
      return {
        success: false,
        existProduct: true,
        message: "قبلا یک محصول با این اسم ثبت شده است",
      };
    }

    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }

    return {
      success: false,
      message: "خطایی در پروسه ایجاد محصول در سرور رخ داد",
    };
  }
}

//////////////////////
//Delete Product

export async function deleteProduct(id) {
  try {
    await connectDB();
    await requireAdmin();

    if (!id) return { success: false, message: "آیدی محصول یافت نشد" };

    await Product.findByIdAndDelete(id);

    revalidatePath("/panel/products");

    return { success: true, message: "محصول مورد نظر با موفقیت حذف شد" };
  } catch (error) {
    console.error("deleteProduct error:", error);
    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }
    return { success: false, message: "خطا در فرآیند حذف محصول" };
  }
}

/////////////////
//Edit Product

export async function editProduct(previousState, formData) {
  try {
    await connectDB();
    await requireAdmin();

    const urls = formData.getAll("url");
    const images = urls
      .map((url, index) => ({ url: url.trim() }))
      .filter((i) => i.url !== "");

    const keys = formData.getAll("key");
    const values = formData.getAll("value");
    const specs = keys
      .map((key, index) => ({
        key: key.trim(),
        value: values[index]?.trim(),
      }))
      .filter((i) => i.key !== "");

    const isActive = () => {
      const activeStatus = formData.get("isActive");
      if (activeStatus === "true") return true;
      if (activeStatus === "false") return false;
    };

    const productId = formData.get("id");

    const form = {
      name: formData.get("name"),
      description: formData.get("description"),
      price: +formData.get("price"),
      discount: +formData.get("discount") || 0,
      category: formData.get("category"),
      brand: formData.get("brand"),
      stock: +formData.get("stock"),
      isActive: isActive(),
      images: images,
      specs: specs,
    };

    const validateFields = productSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { $set: form },
      { new: true, runValidators: true },
    );

    if (!updatedProduct)
      return { success: false, message: "محصول مورد نظر یافت نشد" };

    revalidatePath("/panel/products");

    return { success: true, message: "محصول با موفقیت ویرایش شد" };
  } catch (error) {
    console.log("Edit Product Error:", error);
    if (error.isAuthError) {
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    }
    return { success: false, message: "خطایی در برقرای با سرور رخ داده است !" };
  }
}
