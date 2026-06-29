//@ts-nocheck

import { getCoupons } from "@/actions/couponActions";
import CouponsPage from "@/components/templates/adminPanelPages/CouponsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import connectDB from "@/utils/connectDB";

async function Coupons() {
  try {
    await connectDB();
    const coupons = await getCoupons();
    return (
      <>
        <CouponsPage coupons={coupons} />
      </>
    );
  } catch (error) {
    console.error("Coupons Error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Coupons;
