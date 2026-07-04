//@ts-nocheck

import ErrorPage from "@/components/templates/ErrorPage";
import ProductDetailsPage from "@/components/templates/adminPanelPages/ProductDetailsPage";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";

async function ProductDetails({ params }) {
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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default ProductDetails;
