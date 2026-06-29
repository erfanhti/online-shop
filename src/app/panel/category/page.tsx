//@ts-nocheck

import CategoryPage from "@/components/templates/adminPanelPages/CategoryPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";

async function CategoryManage({ searchParams }) {
  try {
    await connectDB();

    const limit = 8;
    const { page } = await searchParams;

    const totalCategories = await Category.countDocuments();
    const totalPages = Math.ceil(totalCategories / limit);

    const currentPage = +page <= totalPages ? +page : 1;
    const skip = (currentPage - 1) * limit;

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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default CategoryManage;
