import Image from "next/image";
import Link from "next/link";
import { DollarSign, Image as ImageIcon, Star, TrendingUp } from "lucide-react";
import { sp, e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";

interface ProductCardProps {
  product: IProduct;
}

function ProductCard({ product }: ProductCardProps) {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  // --- منطق‌های داینامیک ---

  // 1. آیا محصول در 7 روز گذشته ایجاد شده؟
  const isNew = new Date(product.createdAt) >= oneWeekAgo;

  // 2. آیا محصول تخفیف دارد؟ (فرض میکنیم فیلد discount درصد تخفیف است)
  const hasDiscount = product.discount && product.discount > 0 ? true : false;
  return (
    <Link href={`/product/${product._id}`}>
      <div className="group flex flex-col bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500">
        {/* بخش تصویر محصول */}
        <div className="relative w-full aspect-4/3 bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center overflow-hidden">
          {product.images.length > 0 ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <ImageIcon className="text-gray-300 dark:text-gray-600 transform group-hover:scale-105 transition-transform duration-500" />
          )}

          {/* کانتینر بج‌ها (تخفیف و جدید) */}
          <div className="absolute w-full top-4 flex justify-between  items-center px-4">
            {/* بج تخفیف (داینامیک) */}
            {hasDiscount && (
              <div className="flex items-center gap-1 bg-red-400 text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg transition-transform duration-500">
                <span>{e2p(product.discount)}% تخفیف</span>
              </div>
            )}

            {/* بج محصول جدید (داینامیک) */}
            {isNew && (
              <div className="flex items-center gap-1 bg-sky-500 text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg transition-transform duration-500">
                <TrendingUp className="w-3 h-3" />
                <span>جدید</span>
              </div>
            )}
          </div>
        </div>

        {/* محتوای کارت */}
        <div className="flex flex-col grow p-6">
          {/* نام محصول */}
          <div className="mb-3 flex flex-col justify-center">
            <h2 className="font-bold text-gray-800 dark:text-gray-100 text-lg line-clamp-1">
              {product.name}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-bold text-gray-800 dark:text-white">
                  {e2p(product.rating)}
                </span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                (از مجموع {e2p(product.numReviews)} رأی)
              </span>
            </div>
          </div>

          {/* بخش قیمت داینامیک */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 flex items-center justify-between h-18">
            {product.stock === 0 ? (
              <span className="mx-auto text-gray-400">---ناموجود---</span>
            ) : (
              <>
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <DollarSign className="w-5 h-5" />
                  <span className="text-xs font-medium">قیمت کالا</span>
                </div>

                <div className="flex flex-col items-end gap-1">
                  {/* اگر تخفیف داشت، قیمت اصلی را خط خورده نشان بده */}
                  {hasDiscount && (
                    <span className="text-xs text-gray-400 dark:text-gray-500 line-through">
                      {sp(product.price)}
                    </span>
                  )}

                  {/* قیمت نهایی (با یا بدون تخفیف) */}
                  <div className="flex items-center gap-1">
                    <span
                      className={`font-black text-xl ${hasDiscount ? "text-green-600" : "text-sky-600 dark:text-sky-400"}`}
                    >
                      {sp(product.finalPrice)}
                    </span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold">
                      تومان
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
