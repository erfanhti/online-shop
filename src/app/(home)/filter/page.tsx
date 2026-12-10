import FilteredProductsPage from "@/components/templates/mainPages/FilteredProductsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Types } from "mongoose";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

interface FilterSearchParams {
  search?: string;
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

export async function generateMetadata({
  searchParams,
}: FilterPageProps): Promise<Metadata> {
  const params = await searchParams;
  const search = params.search?.trim();
  const categoryId = params.category?.trim();

  let categoryName: string | undefined;

  if (categoryId) {
    try {
      await connectDB();
      const category = await Category.findById(categoryId).select("name").lean();
      categoryName = category?.name;
    } catch (error) {
      console.error("Filter metadata error:", error);
    }
  }

  const subject = search
    ? `نتایج جست‌وجوی «${search}»`
    : categoryName
      ? `محصولات دسته «${categoryName}»`
      : "فهرست محصولات";

  return {
    title: subject,
    description: `${subject} را در نکست شاپ مشاهده و بررسی کنید.`,
    ...(params.page && params.page !== "1"
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

interface FilterQuery {
  isActive: boolean;
  category?: string | { $in: string[] };
  discount?: number | { $gt?: number };
  stock?: number | { $gt?: number };
  price?: { $gte?: number; $lte?: number };
  $and?: Record<string, unknown>[];
}

interface CategoryNode {
  _id: string;
  parentId?: string | null;
  name: string;
}

async function getCategoryDescendantIds(categoryId: string): Promise<string[]> {
  const ids = new Set<string>([categoryId]);
  let frontier = [categoryId];

  while (frontier.length > 0) {
    const children = await Category.find({ parentId: { $in: frontier } })
      .select("_id")
      .lean();
    frontier = children
      .map((child) => String(child._id))
      .filter((childId) => !ids.has(childId));
    frontier.forEach((childId) => ids.add(childId));
  }

  return [...ids];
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
    const now = new Date();
    const activeDiscountFilter = {
      discount: { $gt: 0 },
      $or: [{ discountEndsAt: null }, { discountEndsAt: { $gt: now } }],
    };
    const noDiscountFilter = {
      $or: [
        { discount: { $lte: 0 } },
        { discountEndsAt: { $lte: now } },
      ],
    };

    const selectedCategoryIds = category
      ? await getCategoryDescendantIds(category)
      : [];
    if (selectedCategoryIds.length > 0) query.category = { $in: selectedCategoryIds };
    if (isActive) query.isActive = isActive === "true";
    if (hasDiscount === "true") query.$and = [activeDiscountFilter];
    if (hasDiscount === "false") query.$and = [noDiscountFilter];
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
    const countBaseQuery: {
      isActive: boolean;
      category?: { $in: Types.ObjectId[] };
      price?: { $gte?: number; $lte?: number };
    } = { isActive: true };
    if (selectedCategoryIds.length > 0) {
      // Aggregate does not cast string ids to ObjectIds like Product.find does.
      countBaseQuery.category = {
        $in: selectedCategoryIds.map((id) => new Types.ObjectId(id)),
      };
    }
    if (isActive) countBaseQuery.isActive = isActive === "true";
    if (minPrice || maxPrice) {
      countBaseQuery.price = {};
      if (minPrice) countBaseQuery.price.$gte = +minPrice;
      if (maxPrice) countBaseQuery.price.$lte = +maxPrice;
    }

    const categoryCountQuery = { ...countBaseQuery };
    delete categoryCountQuery.category;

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

      Category.find().select("name parentId").sort({ name: 1 }),

      // شمارش محصولات به ازای هر دسته‌بندی (بر اساس سایر فیلترهای فعال)
      Product.aggregate([
        {
          $match: {
            ...categoryCountQuery,
            ...(hasDiscount === "true"
              ? activeDiscountFilter
              : hasDiscount === "false"
                ? noDiscountFilter
                : {}),
            ...(stock === "true"
              ? { stock: { $gt: 0 } }
              : stock === "false"
                ? { stock: 0 }
                : {}),
          },
        },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),

      // شمارش محصولات دارای/بدون تخفیف
      Product.aggregate([
        { $match: countBaseQuery },
        {
          $group: {
            _id: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$discount", 0] },
                    {
                      $or: [
                        { $eq: ["$discountEndsAt", null] },
                        { $eq: [{ $type: "$discountEndsAt" }, "missing"] },
                        { $gt: ["$discountEndsAt", now] },
                      ],
                    },
                  ],
                },
                "true",
                "false",
              ],
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // شمارش محصولات موجود/ناموجود
      Product.aggregate([
        { $match: countBaseQuery },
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
    const rawCategoryCounts = categoryCounts.reduce<Record<string, number>>(
      (acc, item) => {
        if (item._id) acc[item._id.toString()] = item.count;
        return acc;
      },
      {},
    );

    const categoryNodes = serialize(categoryList) as CategoryNode[];
    const categoryCountsMap = categoryNodes.reduce<Record<string, number>>(
      (acc, categoryNode) => {
        const descendantIds = getDescendantIdsFromNodes(categoryNode._id, categoryNodes);
        acc[categoryNode._id] = descendantIds.reduce(
          (count, descendantId) => count + (rawCategoryCounts[descendantId] || 0),
          0,
        );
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

function getDescendantIdsFromNodes(categoryId: string, nodes: CategoryNode[]): string[] {
  const ids = new Set<string>([categoryId]);
  let frontier = [categoryId];

  while (frontier.length > 0) {
    const nextFrontier = nodes
      .filter((node) => node.parentId && frontier.includes(String(node.parentId)))
      .map((node) => node._id)
      .filter((id) => !ids.has(id));
    nextFrontier.forEach((id) => ids.add(id));
    frontier = nextFrontier;
  }

  return [...ids];
}
