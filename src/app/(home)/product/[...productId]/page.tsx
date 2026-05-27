//@ts-nocheck
import Product from "@/models/Product";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { notFound } from "next/navigation";
import HomeProductDetail from "@/components/templates/HomeProductDetail";
import ErrorPage from "@/components/templates/ErrorPage";

export default async function ProductDetailsPage({ params }) {
  const {
    productId: [id],
  } = await params;

  try {
    await connectDB();

    const product = await Product.findOne({ _id: id }).populate("category");
    if (!product) notFound();

    // ۲. بررسی وجود محصول در سبد خرید کاربر فعلی
    const session = await getServerSession(authOptions);

    let initialInCart = false;

    if (session?.user?.id) {
      const cart = await Cart.findOne({ userId: session?.user?.id }).lean();
      if (cart) {
        initialInCart = cart.items.some(
          (item) => item.productId.toString() === id,
        );
      }
    }

    return (
      <HomeProductDetail
        product={JSON.parse(JSON.stringify(product))}
        initialInCart={initialInCart}
      />
    );
  } catch (error) {
    console.log(error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}
