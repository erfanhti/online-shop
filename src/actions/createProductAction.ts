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

async function addProduct(previousState, formData) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    const user = await User_Shop.findOne({ email: session.user.email });

    if (!session || user?.role !== "ADMIN") {
      return {
        success: false,
        message: "شما دسترسی لازم برای انجام این عملیات را ندارید",
      };
    }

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
      userId: session?.user?.id,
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
    return {
      success: false,
      message: "خطایی در پروسه ایجاد محصول در سرور رخ داد",
    };
  }
}

export { addProduct };
