import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import UsersPage from "@/components/templates/adminPanelPages/UsersPage";
import ErrorPage from "@/components/templates/ErrorPage";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import type { IUser } from "@/models/User";

interface UsersSearchParams {
  page?: string | string[];
  search?: string | string[];
  role?: string | string[];
}

interface UsersPageProps {
  searchParams: Promise<UsersSearchParams>;
}

interface UsersQuery {
  role?: IUser["role"];
  $or?: Array<{
    name?: { $regex: string; $options: string };
    email?: { $regex: string; $options: string };
  }>;
}

export default function Users({ searchParams }: UsersPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <UsersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function UsersContent({ searchParams }: UsersPageProps) {
  await connection();

  try {
    await connectDB();

    const params = await searchParams;
    const searchValue = Array.isArray(params.search) ? params.search[0] : params.search;
    const roleValue = Array.isArray(params.role) ? params.role[0] : params.role;
    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const query: UsersQuery = {};
    if (searchValue) {
      query.$or = [
        { name: { $regex: searchValue, $options: "i" } },
        { email: { $regex: searchValue, $options: "i" } },
      ];
    }
    if (roleValue === "ADMIN" || roleValue === "USER") query.role = roleValue;

    const [paginatedUsers, totalUsers] = await Promise.all([
      User_Shop.find(query).select("-password").skip(skip).limit(limit),
      User_Shop.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalUsers / limit);

    return (
      <div>
        <UsersPage
          users={JSON.parse(JSON.stringify(paginatedUsers))}
          currentPage={currentPage}
          totalPages={totalPages}
          totalUsers={totalUsers}
        />
      </div>
    );
  } catch (error) {
    console.error("Users Page Error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه لیست کاربر ها" />;
  }
}
