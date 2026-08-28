import EditProductPage from "@/components/templates/adminPanelPages/EditProductPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { connection } from "next/server";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

async function EditProduct({ params }) {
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

export default EditProduct;
