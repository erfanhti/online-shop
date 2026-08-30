import { getCoupons } from "@/actions/couponActions";
import CouponsPage from "@/components/templates/adminPanelPages/CouponsPage";
import ErrorPage from "@/components/templates/ErrorPage";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

interface CouponsPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

export default function Coupons({ searchParams }: CouponsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <CouponsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CouponsContent({ searchParams }: CouponsPageProps) {
  await connection();

  try {
    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const coupons = await getCoupons(limit, skip);

    const totalPages = Math.ceil(coupons.totalCoupons / limit);

    return (
      <div>
        <CouponsPage
          coupons={coupons.coupons}
          currentPage={currentPage}
          totalPages={totalPages}
          totalCoupons={coupons.totalCoupons}
        />
      </div>
    );
  } catch (error) {
    console.error("Coupons Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه کدهای تخفیف" />;
  }
}
