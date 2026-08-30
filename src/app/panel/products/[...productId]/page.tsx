import ErrorPage from "@/components/templates/ErrorPage";
import ProductDetailsPage from "@/components/templates/adminPanelPages/ProductDetailsPage";
import Product from "@/models/Product";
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

    const product = await Product.findById(id).populate(
      "salesHistory.orderId",
      "_id",
    );

    return (
      <div>
        <ProductDetailsPage product={JSON.parse(JSON.stringify(product))} />
      </div>
    );
  } catch (error) {
    console.error("Product Details Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه جزییات محصول" />;
  }
}
