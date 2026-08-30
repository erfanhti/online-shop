import EditProductPage from "@/components/templates/adminPanelPages/EditProductPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export default function EditProduct({ params }) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}

async function EditProductContent({ params }) {
  await connection();

  try {
    const {
      productId: [id],
    } = await params;

    await connectDB();

    const [product, categoryList] = await Promise.all([
      Product.findById(id),
      Category.find(),
    ]);

    return (
      <div>
        <EditProductPage
          product={serialize(product)}
          categoryList={serialize(categoryList)}
        />
      </div>
    );
  } catch (error) {
    console.log(error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه ویرایش محصول" />;
  }
}
