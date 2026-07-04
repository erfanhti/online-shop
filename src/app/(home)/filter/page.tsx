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
  } = await searchParams;

  try {
    await connectDB();

    const currentPage = +page || 1;
    const limit = 15;
    const skip = (currentPage - 1) * limit;

    let query = { isActive: true };

    if (category) query.category = category;
    if (isActive) query.isActive = isActive === "true";
    if (hasDiscount === "true") query.discount = { $gt: 0 };
    if (hasDiscount === "false") query.discount = 0;
    if (stock === "true") query.stock = { $gt: 0 };
    if (stock === "false") query.stock = 0;
    // if (search) query.name = { $regex: search, $options: "i" };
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

    const [paginatedProducts, totalCount, categoryList] = await Promise.all([
      Product.find(query)
        .sort(sortQuery)
        .populate("category")
        .skip(skip)
        .limit(limit),

      Product.countDocuments(query),

      Category.find().select("name"),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return (
      <div>
        <FilteredProductsPage
          productList={serialize(paginatedProducts)}
          categoryList={serialize(categoryList)}
          totalPages={totalPages}
          currentPage={currentPage}
          totalCount={totalCount}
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
