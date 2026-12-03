import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import ErrorPage from "@/components/templates/ErrorPage";
import UserOrdersPage from "@/components/templates/userPanelPages/UserOrdersPage";
import { cleanupPendingOrders } from "@/actions/cleanupPendingOrders";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";

interface DashboardPageProps {
  searchParams: Promise<{
    page?: string | string[];
    status?: string | string[];
  }>;
}

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export default function Dashboard({ searchParams }: DashboardPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: DashboardPageProps) {
  await connection();
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  try {
    await connectDB();

    if (!userId) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    await cleanupPendingOrders();

    const params = await searchParams;
    const statusValue = Array.isArray(params.status)
      ? params.status[0]
      : params.status;
    const status = ORDER_STATUSES.find((value) => value === statusValue);
    const { currentPage, skip, limit } = await paginationData(
      Promise.resolve(params),
      10,
    );
    const userOrdersFilter = {
      userId,
      archivedAt: null,
      ...(status ? { status } : {}),
    };

    const [totalOrders, orders] = await Promise.all([
      Order.countDocuments(userOrdersFilter),
      Order.find(userOrdersFilter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);
    const totalPages = Math.ceil(totalOrders / limit);

    return (
      <UserOrdersPage
        orders={JSON.parse(JSON.stringify(orders))}
        currentPage={currentPage}
        totalPages={totalPages}
        totalOrders={totalOrders}
        activeFilter={status ?? ""}
      />
    );
  } catch (error) {
    console.error("User Orders error:", error);
    return <ErrorPage error="خطا در بارگذاری لیست سفارشات" />;
  }
}
