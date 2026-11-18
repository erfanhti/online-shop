import DashboardPage from "@/components/templates/adminPanelPages/DashboardPage";
import ErrorPage from "@/components/templates/ErrorPage";
import {
  getOverviewStats,
  getOrdersAnalytics,
  getUsersAnalytics,
  getProductsAnalytics,
  getPaymentMethodsAnalytics,
  getCouponsForDashboard,
} from "@/actions/dashboardActions";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export default function Panel() {
  return (
    <Suspense fallback={<PageSkeleton variant="dashboard" />}>
      <PanelContent />
    </Suspense>
  );
}

async function PanelContent() {
  await connection();

  try {
    const [
      overviewStats,
      ordersAnalytics,
      usersAnalytics,
      productsAnalytics,
      paymentMethodsAnalytics,
      couponsData,
    ] = await Promise.all([
      getOverviewStats(),
      getOrdersAnalytics("monthly"),
      getUsersAnalytics("monthly"),
      getProductsAnalytics("monthly"),
      getPaymentMethodsAnalytics("monthly"),
      getCouponsForDashboard({ page: 1, limit: 8 }),
    ]);

    return (
      <DashboardPage
        overviewStats={serialize(overviewStats)}
        initialOrdersData={serialize(ordersAnalytics)}
        initialUsersData={serialize(usersAnalytics)}
        initialProductsData={serialize(productsAnalytics)}
        initialPaymentMethodsData={serialize(paymentMethodsAnalytics)}
        initialCoupons={serialize(couponsData)}
      />
    );
  } catch (error) {
    console.error("Panel Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه پنل ادمین" />;
  }
}
