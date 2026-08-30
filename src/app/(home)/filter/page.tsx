import FilteredProductsPage from "@/components/templates/mainPages/FilteredProductsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

interface FilterSearchParams {
  category?: string;
  isActive?: string;
  hasDiscount?: string;
  stock?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: string;
  sort?: string;
  view?: string;
}

interface FilterPageProps {
  searchParams: Promise<FilterSearchParams>;
}

interface FilterQuery {
  isActive: boolean;
  category?: string;
  discount?: number | { $gt?: number };
  stock?: number | { $gt?: number };
  price?: { $gte?: number; $lte?: number };
}

export default function Filter({ searchParams }: FilterPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <FilterContent searchParams={searchParams} />
    </Suspense>
  );
}

async function FilterContent({ searchParams }: FilterPageProps) {
  const {
    category,
    isActive,
    hasDiscount,
    stock,
    minPrice,
    maxPrice,
    sort,
    view,
  } = await searchParams;

  await connection();

  try {
    await connectDB();

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const currentView = view === "list" ? "list" : "grid";

    const query: FilterQuery = { isActive: true };

    if (category) query.category = category;
    if (isActive) query.isActive = isActive === "true";
    if (hasDiscount === "true") query.discount = { $gt: 0 };
    if (hasDiscount === "false") query.discount = 0;
    if (stock === "true") query.stock = { $gt: 0 };
    if (stock === "false") query.stock = 0;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = +minPrice;
      if (maxPrice) query.price.$lte = +maxPrice;
    }

    let sortQuery: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price_desc") sortQuery = { price: -1 };
    if (sort === "price_asc") sortQuery = { price: 1 };
    if (sort === "discount_desc") sortQuery = { discount: -1 };
    if (sort === "sales_desc") sortQuery = { totalSold: -1 };

    // ─── کوئری‌های پایه برای شمارش فیلترها (بدون اعمال همون فیلتر خاص) ───
    const baseWithoutCategory = { ...query };
    delete baseWithoutCategory.category;

    const baseWithoutDiscount = { ...query };
    delete baseWithoutDiscount.discount;

    const baseWithoutStock = { ...query };
    delete baseWithoutStock.stock;

    const [
      paginatedProducts,
      totalCount,
      categoryList,
      categoryCounts,
      discountCounts,
      stockCounts,
    ] = await Promise.all([
      Product.find(query)
        .sort(sortQuery)
        .populate("category")
        .skip(skip)
        .limit(limit),

      Product.countDocuments(query),

      Category.find().select("name"),

      // شمارش محصولات به ازای هر دسته‌بندی (بر اساس سایر فیلترهای فعال)
      Product.aggregate([
        { $match: baseWithoutCategory },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),

      // شمارش محصولات دارای/بدون تخفیف
      Product.aggregate([
        { $match: baseWithoutDiscount },
        {
          $group: {
            _id: { $cond: [{ $gt: ["$discount", 0] }, "true", "false"] },
            count: { $sum: 1 },
          },
        },
      ]),

      // شمارش محصولات موجود/ناموجود
      Product.aggregate([
        { $match: baseWithoutStock },
        {
          $group: {
            _id: { $cond: [{ $gt: ["$stock", 0] }, "true", "false"] },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    // تبدیل نتایج aggregate به آبجکت‌های ساده key-value برای دسترسی راحت‌تر در کلاینت
    const categoryCountsMap = categoryCounts.reduce<Record<string, number>>(
      (acc, item) => {
        if (item._id) acc[item._id.toString()] = item.count;
        return acc;
      },
      {},
    );

    const discountCountsMap = discountCounts.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item._id] = item.count;
        return acc;
      },
      {},
    );

    const stockCountsMap = stockCounts.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item._id] = item.count;
        return acc;
      },
      {},
    );

    return (
      <div>
        <FilteredProductsPage
          productList={serialize(paginatedProducts)}
          categoryList={serialize(categoryList)}
          totalPages={totalPages}
          currentPage={currentPage}
          totalCount={totalCount}
          currentView={currentView}
          filterCounts={{
            category: categoryCountsMap,
            discount: discountCountsMap,
            stock: stockCountsMap,
          }}
        />
      </div>
    );
  } catch (error) {
    console.error("Database error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه فیلتر محصولات" />;
  }
}
