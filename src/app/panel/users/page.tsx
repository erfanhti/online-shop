//@ts-nocheck

import connectDB from "@/utils/connectDB";
import User_Shop from "@/models/User";
import UsersPage from "@/components/templates/adminPanelPages/UsersPage";
import ErrorPage from "@/components/templates/ErrorPage";

async function Users({ searchParams }) {
  try {
    await connectDB();

    const { page } = await searchParams;

    const currentPage = +page || 1;
    const limit = 10;
    const skip = (currentPage - 1) * limit;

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
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Users;
