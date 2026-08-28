import CategoryPage from "@/components/templates/adminPanelPages/CategoryPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";

interface CategoryPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

async function CategoryManage({ searchParams }: CategoryPageProps) {
  await connection();

  try {
    await connectDB();

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const totalCategories = await Category.countDocuments();
    const totalPages = Math.ceil(totalCategories / limit);

    const paginatedCategories = await Category.find().skip(skip).limit(limit);

    return (
      <div>
        <CategoryPage
          categoryList={JSON.parse(JSON.stringify(paginatedCategories))}
          currentPage={currentPage}
          totalPages={totalPages}
          totalCategories={totalCategories}
        />
      </div>
    );
  } catch (error) {
    console.error("Category Manage Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه دسته بندی ها " />;
  }
}

export default CategoryManage;
