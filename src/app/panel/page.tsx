import DashboardPage from "@/components/templates/adminPanelPages/DashboardPage";
import ErrorPage from "@/components/templates/ErrorPage";
import {
  getOverviewStats,
  getOrdersAnalytics,
  getUsersAnalytics,
  getProductsAnalytics,
  getCouponsForDashboard,
} from "@/actions/dashboardActions";
import { connection } from "next/server";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

async function Panel() {
  await connection();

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
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه پنل ادمین" />;
  }
}

export default Panel;
