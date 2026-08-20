//@ts-nocheck
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import FavoritesListPage from "@/components/templates/mainPages/FavoritesListPage";
import Wishlist from "@/models/Wishlist";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";

async function Favorites() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      return <ErrorPage error="لطفاً ابتدا وارد حساب کاربری خود شوید" />;
    }

    const wishlist = await Wishlist.findOne({ userId })
      .populate({
        path: "products",
        populate: { path: "category" },
      })
      .lean();

    const favoriteProducts = wishlist ? wishlist.products : [];
    return (
      <FavoritesListPage
        products={JSON.parse(JSON.stringify(favoriteProducts))}
        userId={userId}
      />
    );
  } catch (error) {
    console.error("Favorites Page error:", error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Favorites;
