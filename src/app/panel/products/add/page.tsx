//@ts-nocheck
import AddProductPage from "@/components/templates/adminPanelPages/AddProductPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";

async function AddProduct() {
  try {
    await connectDB();

    const categoryList = (await Category.find()) || [];
    return (
      <div>
        <AddProductPage
          categoryList={JSON.parse(JSON.stringify(categoryList))}
        />
      </div>
    );
  } catch (error) {
    console.error("Add Product Error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default AddProduct;
