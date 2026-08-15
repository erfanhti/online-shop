//@ts-nocheck

import FilteredProductsPage from "@/components/templates/mainPages/FilteredProductsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";

const serialize = (data) => JSON.parse(JSON.stringify(data));

async function Filter({ searchParams }) {
  const {
    category,
    isActive,
    hasDiscount,
    stock,
    minPrice,
    maxPrice,
    page,
    sort,
    view,
  } = await searchParams;

  try {
    await connectDB();

    const currentPage = +page || 1;
    const limit = 15;
    const skip = (currentPage - 1) * limit;
    const currentView = view === "list" ? "list" : "grid";

    let query = { isActive: true };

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

    let sortQuery = { createdAt: -1 };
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
    const categoryCountsMap = categoryCounts.reduce((acc, item) => {
      if (item._id) acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    const discountCountsMap = discountCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const stockCountsMap = stockCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Filter;
