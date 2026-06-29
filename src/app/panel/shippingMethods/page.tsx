//@ts-nocheck

import { getMethods } from "@/actions/ShippingMethodActions";
import ShippingMethodsPage from "@/components/templates/adminPanelPages/ShippingMethodsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";

async function ShippingMethods() {
  try {
    await connectDB();

    const methods = await getMethods();

    return (
      <>
        <ShippingMethodsPage shippingMethods={methods} />
      </>
    );
  } catch (error) {
    console.error("Shipping Methods Error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default ShippingMethods;
