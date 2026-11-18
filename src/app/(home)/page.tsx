import HomePage from "@/components/templates/mainPages/HomePage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "فروشگاه آنلاین",
  description: "خرید آنلاین محصولات متنوع با ارسال مطمئن در نکست شاپ.",
};
import ErrorPage from "@/components/templates/ErrorPage";
import { getHomePageData } from "@/actions/homeActions";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

export default function Home() {
  return (
    <Suspense fallback={<PageSkeleton variant="home" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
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
