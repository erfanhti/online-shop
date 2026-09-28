import ErrorPage from "@/components/templates/ErrorPage";
import ProductsPage from "@/components/templates/adminPanelPages/ProductsPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { Types } from "mongoose";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

interface ProductsQuery {
  category?: string | Types.ObjectId | { $in: Types.ObjectId[] };
  isActive?: boolean;
  discount?: number | { $gt: number };
  stock?: number | { $gt: number };
  name?: { $regex: string; $options: string };
  price?: { $gte?: number; $lte?: number };
}

export default function Products({ searchParams }) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsContent({ searchParams }) {
  await connection();

  try {
    await connectDB();

    const {
      category,
      isActive,
      hasDiscount,
      stock,
      search,
      minPrice,
      maxPrice,
    } = await searchParams;

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const query: ProductsQuery = {};

    if (category) {
      const categories = await Category.find().select("_id parentId").lean();
      const categoryIds = new Set<string>([category]);
      let parentIds = [category];
      const visitedParentIds = new Set<string>();

      while (parentIds.length > 0) {
        parentIds = parentIds.filter((parentId) => {
          if (visitedParentIds.has(parentId)) return false;
          visitedParentIds.add(parentId);
          return true;
        });
        if (parentIds.length === 0) break;

        const children = categories.filter(
          (item) => item.parentId && parentIds.includes(item.parentId.toString()),
        );
        const childIds = children
          .map((item) => item._id.toString())
          .filter((id) => !categoryIds.has(id));

        childIds.forEach((id) => categoryIds.add(id));
        parentIds = childIds;
      }

      query.category = {
        $in: Array.from(categoryIds).map((id) => new Types.ObjectId(id)),
      };
    }
    if (isActive) query.isActive = isActive === "true";
    if (hasDiscount === "true") query.discount = { $gt: 0 };
    if (hasDiscount === "false") query.discount = 0;
    if (stock === "true") query.stock = { $gt: 0 };
    if (stock === "false") query.stock = 0;
    if (search) query.name = { $regex: search, $options: "i" };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = +minPrice;
      if (maxPrice) query.price.$lte = +maxPrice;
    }

    const [paginatedProducts, statsAggregation, categoryList] =
      await Promise.all([
        Product.find(query)
          .populate("category")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),

        Product.aggregate([
          { $match: query },
          {
            $group: {
              _id: null,
              totalCount: { $sum: 1 },
              totalStock: { $sum: { $ifNull: ["$stock", 0] } },
              totalValue: { $sum: "$price" },
              outOfStock: {
                $sum: { $cond: [{ $eq: ["$stock", 0] }, 1, 0] },
              },
            },
          },
        ]),

        Category.find().select("_id name parentId").sort({ name: 1 }),
      ]);

    const dbStats = statsAggregation[0] || {
      totalCount: 0,
      totalStock: 0,
      totalValue: 0,
      outOfStock: 0,
    };

    const totalPages = Math.ceil(dbStats.totalCount / limit);

    return (
      <div>
        <ProductsPage
          productList={serialize(paginatedProducts)}
          categoryList={serialize(categoryList)}
          stats={dbStats}
          totalPages={totalPages}
          currentPage={currentPage}
        />
      </div>
    );
  } catch (error) {
    console.error("Admin Product List Page error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه لیست محصولات" />;
  }
}
