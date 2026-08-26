import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import AddressSection from "@/components/templates/userPanelPages/AddressSection";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { getServerSession } from "next-auth";

async function Address({ searchParams }) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      throw new Error("لطفا ابتدا وارد شوید");
    }

    const { currentPage, skip, limit } = await paginationData(searchParams, 10);

    const user = await User_Shop.findById(userId)
      .select("addresses")
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(user.addresses.length / limit);

    return (
      <AddressSection
        addresses={JSON.parse(JSON.stringify(user.addresses || []))}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    );
  } catch (error) {
    console.error("Favorites Page error:", error);
    return <ErrorPage error="خطا در دریافت اطلاعات صفحه آدرس ها" />;
  }
}

export default Address;
