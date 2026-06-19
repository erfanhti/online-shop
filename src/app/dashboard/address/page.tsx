//@ts-nocheck

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import AddressSection from "@/components/templates/userPanelPages/AddressSection";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

async function Address() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    const userId = session?.user?.id;

    const user = await User_Shop.findById(userId).select("addresses");

    return (
      <AddressSection
        addresses={JSON.parse(JSON.stringify(user.addresses || []))}
      />
    );
  } catch (error) {
    console.error("Favorites Page error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Address;
