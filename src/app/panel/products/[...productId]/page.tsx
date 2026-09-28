import ErrorPage from "@/components/templates/ErrorPage";
import ProductDetailsPage from "@/components/templates/adminPanelPages/ProductDetailsPage";
import Product from "@/models/Product";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function ProductDetails({ params }) {
  return (
    <Suspense fallback={<PageSkeleton variant="detail" />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}

async function ProductDetailsContent({ params }) {
  await connection();

  try {
    const {
      productId: [id],
    } = await params;

    await connectDB();

    const [product, categories] = await Promise.all([
      Product.findById(id)
        .populate("category")
        .populate("salesHistory.orderId", "_id"),
      Category.find().select("_id name parentId").lean(),
    ]);

    return (
      <div>
        <ProductDetailsPage
          product={JSON.parse(JSON.stringify(product))}
          categories={JSON.parse(JSON.stringify(categories))}
        />
      </div>
    );
  } catch (error) {
    console.error("Product Details Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه جزییات محصول" />;
  }
}
