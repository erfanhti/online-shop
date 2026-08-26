import { getMethods } from "@/actions/ShippingMethodActions";
import ShippingMethodsPage from "@/components/templates/adminPanelPages/ShippingMethodsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";

async function ShippingMethods() {
  try {
    await connectDB();

    const methods = await getMethods();

    return (
      <div>
        <ShippingMethodsPage shippingMethods={methods} />
      </div>
    );
  } catch (error) {
    console.error("Shipping Methods Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه روش های ارسال" />;
  }
}

export default ShippingMethods;
