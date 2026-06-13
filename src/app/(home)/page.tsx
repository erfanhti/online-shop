//@ts-nocheck

import Product from "@/models/Product";
import HomePage from "@/components/templates/mainPages/HomePage";
import connectDB from "@/utils/connectDB";
import ErrorPage from "@/components/templates/ErrorPage";

export default async function Home({ searchParams }) {
  const { category, hasDiscount, stock, minPrice, maxPrice, page } =
    await searchParams;

  const currentPage = +page || 1;
  const limit = 16;
  const skip = (currentPage - 1) * limit;

  try {
    await connectDB();
    const totalCount = await Product.countDocuments({ isActive: true });
    const products = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit);
    return (
      <>
        <HomePage
          products={products}
          totalPages={totalPages}
          currentPage={currentPage}
        />
      </>
    );
  } catch (error) {
    console.error("Database error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}
