import ErrorPage from "@/components/templates/ErrorPage";
import ProductsPage from "@/components/templates/adminPanelPages/ProductsPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

interface ProductsQuery {
  category?: string;
  isActive?: boolean;
  discount?: number | { $gt: number };
  stock?: number | { $gt: number };
  name?: { $regex: string; $options: string };
  price?: { $gte?: number; $lte?: number };
}

async function Products({ searchParams }) {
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
      page,
    } = await searchParams;

    const currentPage = +(page ?? "") || 1;
    const limit = 10;
    const skip = (currentPage - 1) * limit;

    const query: ProductsQuery = {};

    if (category) query.category = category;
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

        Category.find().select("name"),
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
    console.error("Database error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Products;
