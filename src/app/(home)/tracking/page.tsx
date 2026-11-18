import TrackingPage from "@/components/templates/mainPages/TrackingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  description: "با وارد کردن اطلاعات سفارش، وضعیت ارسال آن را پیگیری کنید.",
};


async function Tracking() {
  return (
    <div>
      <TrackingPage />
    </div>
  );
}

export default Tracking;
