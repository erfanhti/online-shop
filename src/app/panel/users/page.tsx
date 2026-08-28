import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import UsersPage from "@/components/templates/adminPanelPages/UsersPage";
import ErrorPage from "@/components/templates/ErrorPage";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";

interface UsersPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

async function Users({ searchParams }: UsersPageProps) {
  await connection();

  try {
    await connectDB();

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const paginatedUsers = await User_Shop.find()
      .select("-password")
      .skip(skip)
      .limit(limit);

    const totalUsers = await User_Shop.countDocuments();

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

export default Users;
