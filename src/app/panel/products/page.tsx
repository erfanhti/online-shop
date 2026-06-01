//@ts-nocheck

import ErrorPage from "@/components/templates/ErrorPage";
import ProductsPage from "@/components/templates/adminPanelPages/ProductsPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";

const serialize = (data) => JSON.parse(JSON.stringify(data));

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

    const currentPage = +page || 1;
    const limit = 10;
    const skip = (currentPage - 1) * limit;

    let query = {};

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
        Product.find(query).populate("category").skip(skip).limit(limit),

        // سپردن تمام محاسبات آماری و تعداد کل به دیتابیس (فوق‌العاده سریع)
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

// //@ts-nocheck
// import ErrorPage from "@/components/templates/ErrorPage";
// import ProductsPage from "@/components/templates/ProductsPage";
// import Category from "@/models/Category";
// import Product from "@/models/Product";
// import connectDB from "@/utils/connectDB";

// async function Products({ searchParams }) {
//   try {
//     await connectDB();

//     const {
//       category,
//       isActive,
//       hasDiscount,
//       stock,
//       search,
//       minPrice,
//       maxPrice,
//       page,
//     } = await searchParams;

//     const currentPage = +page || 1;
//     const limit = 10;
//     const skip = (currentPage - 1) * limit;

//     let query = {};

//     if (category) query.category = category;
//     if (isActive) query.isActive = isActive;
//     if (hasDiscount === "true") query.discount = { $gt: 0 };
//     if (hasDiscount === "false") query.discount = 0;
//     if (stock === "true") query.stock = { $gt: 0 };
//     if (stock === "false") query.stock = 0;
//     if (search) query.name = { $regex: search, $options: "i" };
//     if (minPrice && maxPrice)
//       query.price = { $gte: +minPrice, $lte: +maxPrice };

//     const [paginatedProducts, totalCount, allFilteredProducts, categoryList] =
//       await Promise.all([
//         Product.find(query).populate("category").skip(skip).limit(limit),
//         Product.countDocuments(query),
//         Product.find(query).select("price stock").lean(),
//         Category.find().lean(),
//       ]);

//     const stats = {
//       totalCount: totalCount,
//       totalStock: allFilteredProducts.reduce(
//         (acc, curr) => acc + (curr.stock || 0),
//         0,
//       ),
//       totalValue: allFilteredProducts.reduce(
//         (acc, curr) => acc + curr.price,
//         0,
//       ),
//       outOfStock: allFilteredProducts.filter((p) => p.stock === 0).length,
//     };

//     const totalPages = Math.ceil(totalCount / limit);
//     const finalProductsList = paginatedProducts.map((doc) => doc.toJSON());

//     console.log(finalProductsList);

//     return (
//       <div>
//         <ProductsPage
//           productList={JSON.parse(JSON.stringify(finalProductsList))}
//           categoryList={JSON.parse(JSON.stringify(categoryList))}
//           stats={stats}
//           totalPages={totalPages}
//           currentPage={currentPage}
//         />
//       </div>
//     );
//   } catch (error) {
//     console.log(error);
//     return (
//       <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
//     );
//   }
// }

// export default Products;
