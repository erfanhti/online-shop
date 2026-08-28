import HomePage from "@/components/templates/mainPages/HomePage";
import ErrorPage from "@/components/templates/ErrorPage";
import { getHomePageData } from "@/actions/homeActions";
import { connection } from "next/server";

export const instant = false;

export default async function Home() {
  await connection();

  try {
    const { bestSelling, newest, discounted, categories } =
      await getHomePageData();

    return (
      <HomePage
        bestSelling={bestSelling}
        newest={newest}
        discounted={discounted}
        categories={categories}
      />
    );
  } catch (error) {
    console.error("Database error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه اصلی وبسایت" />;
  }
}
