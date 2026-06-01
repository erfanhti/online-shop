//@ts-nocheck

import EditProductPage from "@/components/templates/adminPanelPages/EditProductPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";

const serialize = (data) => JSON.parse(JSON.stringify(data));

async function EditProduct({ params }) {
  try {
    const {
      productId: [id],
    } = await params;

    await connectDB();

    const product = await Product.findById(id);
    const categoryList = await Category.find();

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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default EditProduct;
