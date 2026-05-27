//@ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import Product from "@/models/Product";
import User_Shop from "@/models/User";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { productSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

async function editProduct(previousState, formData) {
  try {
    await connectDB();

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

    const session = await getServerSession(authOptions);
    const [user] = await User_Shop.find({ email: session.user.email });

    if (!session || user.role !== "ADMIN") {
      return {
        success: false,
        message: "شما دسترسی لازم برای انجام این عملیات را ندارید",
      };
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { $set: form },
      { new: true, runValidators: true },
    );

    if (!updatedProduct)
      return { success: false, message: "محصول مورد نظر یافت نشد" };

    // await revalidatePath(`/panel/products/${productId}`);
    revalidatePath("/panel/products");

    return { success: true, message: "محصول با موفقیت ویرایش شد" };
  } catch (error) {
    console.log(error);
    return { success: false, message: "خطایی در برقرای با سرور رخ داده است !" };
  }
}

export default editProduct;
