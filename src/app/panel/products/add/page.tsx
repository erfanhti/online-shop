import AddProductPage from "@/components/templates/adminPanelPages/AddProductPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function AddProduct() {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      <AddProductContent />
    </Suspense>
  );
}

async function AddProductContent() {
  await connection();

  try {
    await connectDB();

    const categoryList = (await Category.find()) || [];
    return (
      <div>
        <AddProductPage
          categoryList={JSON.parse(JSON.stringify(categoryList))}
        />
      </div>
    );
  } catch (error) {
    console.error("Add Product Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه افزودن محصول" />;
  }
}
