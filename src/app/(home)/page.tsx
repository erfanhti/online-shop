//@ts-nocheck

import HomePage from "@/components/templates/mainPages/HomePage";
import ErrorPage from "@/components/templates/ErrorPage";
import { getHomePageData } from "@/actions/homeActions";

export default async function Home() {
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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

