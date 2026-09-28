import CategoryPage from "@/components/templates/adminPanelPages/CategoryPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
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

    const [categories, productCounts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    ]);
    const counts: Record<string, number> = Object.fromEntries(
      categories.map((category) => [String(category._id), 0]),
    );

    productCounts.forEach((item) => {
      const categoryId = String(item._id);
      if (counts[categoryId] !== undefined) counts[categoryId] += item.count;
    });

    const categoryById = new Map(
      categories.map((category) => [String(category._id), category]),
    );

    productCounts.forEach((item) => {
      let parentId = categoryById.get(String(item._id))?.parentId;
      const visited = new Set<string>();

      while (parentId && !visited.has(String(parentId))) {
        const parentKey = String(parentId);
        visited.add(parentKey);
        counts[parentKey] += item.count;
        parentId = categoryById.get(parentKey)?.parentId;
      }
    });
    const allCategories = await Category.find()
      .select("_id name parentId")
      .sort({ name: 1 })
      .lean();

    return (
      <CategoryPage
        categoryList={JSON.parse(JSON.stringify(categories))}
        productCounts={counts}
        allCategories={JSON.parse(JSON.stringify(allCategories))}
      />
    );
  } catch (error) {
    console.error("Category Manage Error:", error);

    return <ErrorPage error="خطا در دریافت اطلاعات صفحه دسته بندی ها" />;
  }
}
