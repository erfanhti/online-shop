//@ts-nocheck

import DashboardPage from "@/components/templates/adminPanelPages/DashboardPage";
import ErrorPage from "@/components/templates/ErrorPage";
import {
  getOverviewStats,
  getOrdersAnalytics,
  getUsersAnalytics,
  getProductsAnalytics,
  getCouponsForDashboard,
} from "@/actions/dashboardActions";

const serialize = (data) => JSON.parse(JSON.stringify(data));

async function Panel() {
  try {
    const [
      overviewStats,
      ordersAnalytics,
      usersAnalytics,
      productsAnalytics,
      couponsData,
    ] = await Promise.all([
      getOverviewStats(),
      getOrdersAnalytics("monthly"),
      getUsersAnalytics("monthly"),
      getProductsAnalytics("monthly"),
      getCouponsForDashboard({ page: 1, limit: 8 }),
    ]);

    return (
      <DashboardPage
        overviewStats={serialize(overviewStats)}
        initialOrdersData={serialize(ordersAnalytics)}
        initialUsersData={serialize(usersAnalytics)}
        initialProductsData={serialize(productsAnalytics)}
        initialCoupons={serialize(couponsData)}
      />
    );
  } catch (error) {
    console.error("Panel Error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Panel;
