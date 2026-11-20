"use client";

import { useEffect, useState } from "react";
import { toggleWishlist } from "@/actions/wishlistActions";
import Pagination from "@/components/modules/Pagination";
import { Heart, ImageIcon, Trash2, ArrowRight } from "lucide-react";
import { sp } from "@/utils/replaceNumbers";
import Link from "next/link";
import toast from "react-hot-toast";
import Image from "next/image";
import type { IProduct } from "@/models/Product";

interface FavoriteProduct extends Omit<IProduct, "category" | "_id"> {
  _id: string;
  category: {
    _id: string;
    name: string;
  } | null;
}

interface FavoritesListPageProps {
  products: FavoriteProduct[];
  userId: string;
  currentPage: number;
  totalPages: number;
  totalProducts: number;
}

export default function FavoritesListPage({
  products: initialProducts,
  userId,
  currentPage,
  totalPages,
  totalProducts,
}: FavoritesListPageProps) {
  const [products, setProducts] = useState(initialProducts);
  const [visibleTotalProducts, setVisibleTotalProducts] =
    useState(totalProducts);

  useEffect(() => {
    setProducts(initialProducts);
    setVisibleTotalProducts(totalProducts);
  }, [initialProducts, totalProducts]);

  const handleRemoveFavorite = async (productId: string) => {
    // تغییر آنی وضعیت ظاهر (Optimistic UI Approach)
    const previousProducts = [...products];
    setProducts((prev) => prev.filter((p) => p._id !== productId));
    const result = await toggleWishlist(productId, userId);

    if (result.success && !result.isFavorite) {
      setVisibleTotalProducts((count) => Math.max(0, count - 1));
      toast.success(result.message);
    } else {
      setProducts(previousProducts);
      toast.error(result.message);
    }
  };

  return (
    <div className="container mx-auto max-w-full px-4 py-8">
      {/* هدر صفحه */}
      <div className="flex items-center gap-3 pb-5 mb-8">
        <Heart className="w-7 h-7 text-red-500 fill-red-500" />
        <h1 className="text-2xl font-bold dark:text-white">
          لیست علاقه‌مندی‌های من
        </h1>
        <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-xl font-medium">
          {sp(visibleTotalProducts)} محصول
        </span>
      </div>

      {/* حالت خالی بودن لیست */}
      {visibleTotalProducts === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 text-center max-w-xl mx-auto shadow-sm">
          <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-full text-red-500 mb-4">
            <Heart className="w-12 h-12" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
            لیست علاقه‌مندی‌های شما خالی است!
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6 leading-relaxed">
            شما هنوز هیچ محصولی را به لیست علاقه‌مندی‌های خود اضافه نکرده‌اید.
            محصولات مورد علاقه خود را لایک کنید تا اینجا نمایش داده شوند.
          </p>
          <Link
            href="/filter"
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-medium px-6 py-3 rounded-xl transition-colors text-sm"
          >
            <span>مشاهده فروشگاه</span>
            <ArrowRight className="w-4 h-4 rotate-180" />
          </Link>
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-gray-500 dark:text-gray-400">
          فهرست این صفحه خالی است؛ به صفحه‌ی قبلی برگردید.
        </div>
      ) : (
        /* گرید ریسپانسیو محصولات */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-400 flex flex-col h-full relative hover:-translate-y-1"
            >
              {/* دکمه حذف سریع در بالای کارت */}
              <button
                onClick={() => handleRemoveFavorite(product._id)}
                className="absolute top-3 left-3 z-10 p-2 rounded-xl bg-white/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 border border-gray-100 dark:border-gray-700 backdrop-blur-sm transition-colors duration-400 shadow-sm cursor-pointer"
                title="حذف از علاقه‌مندی‌ها"
              >
                <Trash2 size={20} />
              </button>

              {/* تصویر محصول */}
              <Link href={`/product/${product._id}`} className="block">
                <div className="relative aspect-4/3 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-center p-6">
                  {product.images.length > 0 ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-400"
                    />
                  ) : (
                    <ImageIcon className="w-14 h-14 text-gray-300 dark:text-gray-600 transform group-hover:scale-105 transition-transform duration-400" />
                  )}
                </div>
              </Link>

              {/* محتوای متنی کارت */}
              <div className="p-5 flex flex-col grow justify-between border-t border-gray-50 dark:border-gray-800/50">
                <div className="space-y-2">
                  {/* دسته‌بندی */}
                  <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
                    {product.category?.name || "دسته‌بندی نشده"}
                  </span>
                  {/* عنوان محصول */}
                  <h3 className="font-bold dark:text-white text-base leading-snug line-clamp-2">
                    {product.name}
                  </h3>
                </div>

                {/* بخش دکمه هدایت و جزییات زیرین */}
                <div className="pt-4 mt-4 border-t border-gray-50 dark:border-gray-800/50 flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400">برند</span>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {product.brand || "متفرقه"}
                    </span>
                  </div>

                  <Link
                    href={`/product/${product._id}`}
                    className="text-xs font-medium bg-sky-700 hover:bg-sky-600 text-white px-3.5 py-2 rounded-xl transition-all"
                  >
                    مشاهده محصول
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}
