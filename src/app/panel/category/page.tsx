import CategoryPage from "@/components/templates/adminPanelPages/CategoryPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

interface CategoryPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

export default function CategoryManage({ searchParams }: CategoryPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <CategoryManageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryManageContent({ searchParams }: CategoryPageProps) {
  await connection();

  try {
    await connectDB();

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const totalCategories = await Category.countDocuments();

    const totalPages = Math.ceil(totalCategories / limit);

    const paginatedCategories = await Category.find()
      .skip(skip)
      .limit(limit)
      .lean();

    return (
      <CategoryPage
        categoryList={JSON.parse(JSON.stringify(paginatedCategories))}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCategories={totalCategories}
      />
    );
  } catch (error) {
    console.error("Category Manage Error:", error);

    return <ErrorPage error="خطا در دریافت اطلاعات صفحه دسته بندی ها" />;
  }
}
