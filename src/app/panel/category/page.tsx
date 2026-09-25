import CategoryPage from "@/components/templates/adminPanelPages/CategoryPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function CategoryManage() {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <CategoryManageContent />
    </Suspense>
  );
}

async function CategoryManageContent() {
  await connection();

  try {
    await connectDB();

    const categories = await Category.find().sort({ name: 1 }).lean();
    const allCategories = await Category.find()
      .select("_id name parentId")
      .sort({ name: 1 })
      .lean();

    return (
      <CategoryPage
        categoryList={JSON.parse(JSON.stringify(categories))}
        allCategories={JSON.parse(JSON.stringify(allCategories))}
      />
    );
  } catch (error) {
    console.error("Category Manage Error:", error);

    return <ErrorPage error="خطا در دریافت اطلاعات صفحه دسته بندی ها" />;
  }
}
