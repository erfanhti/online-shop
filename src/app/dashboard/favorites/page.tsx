import mongoose from "mongoose";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ErrorPage from "@/components/templates/ErrorPage";
import FavoritesListPage from "@/components/templates/mainPages/FavoritesListPage";
import Wishlist from "@/models/Wishlist";
import connectDB from "@/utils/connectDB";
import { paginationData } from "@/utils/paginationData";
import { connection } from "next/server";

interface FavoritesPageProps {
  searchParams: Promise<{
    page?: string | string[];
  }>;
}

async function Favorites({ searchParams }: FavoritesPageProps) {
  await connection();
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  try {
    await connectDB();

    if (!userId) {
      return <ErrorPage error="لطفاً ابتدا وارد حساب کاربری خود شوید" />;
    }

    const { currentPage, skip, limit } = await paginationData(searchParams, 8);

    const result = await Wishlist.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
        },
      },

      {
        $facet: {
          products: [
            { $unwind: "$products" },
            { $skip: skip },
            { $limit: limit },
            {
              $lookup: {
                from: "products",
                localField: "products",
                foreignField: "_id",
                as: "product",
              },
            },

            { $unwind: "$product" },
            {
              $replaceRoot: {
                newRoot: "$product",
              },
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                as: "category",
              },
            },

            {
              $unwind: {
                path: "$category",
                preserveNullAndEmptyArrays: true,
              },
            },
          ],

          total: [
            {
              $project: {
                totalProducts: {
                  $size: "$products",
                },
              },
            },
          ],
        },
      },
    ]);

    const products = result[0]?.products ?? [];

    const totalProducts = result[0]?.total[0]?.totalProducts ?? 0;

    const totalPages = Math.ceil(totalProducts / limit);

    return (
      <FavoritesListPage
        products={JSON.parse(JSON.stringify(products))}
        userId={userId}
        currentPage={currentPage}
        totalPages={totalPages}
        totalProducts={totalProducts}
      />
    );
  } catch (error) {
    console.error("Favorites Page error:", error);

    return <ErrorPage error="خطا در دریافت اطلاعات صفحه علاقه مندی ها" />;
  }
}

export default Favorites;
