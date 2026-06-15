//@ts-nocheck

import { DollarSign, Image, Star, TrendingUp } from "lucide-react";
import { sp, e2p } from "@/utils/replaceNumbers";
import Link from "next/link";
import GlassCard from "@/components/primitives/GlassCard";
import GlassBadge from "@/components/primitives/GlassBadge";

function ProductCard({ product }) {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  // منطق‌های داینامیک
  const isNew = new Date(product.createdAt) >= oneWeekAgo;
  const hasDiscount = product.discount && product.discount > 0 ? true : false;
  const isOutOfStock = product.stock === 0;

  return (
    <Link href={`/product/${product._id}`}>
      <GlassCard
        variant="interactive"
        padding="md"
        rounded="lg"
        interactive
        className="h-full"
      >
        {/* بخش تصویر محصول */}
        <div className="relative w-full aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center overflow-hidden mb-4 rounded-lg">
          <Image className="w-12 h-12 text-slate-300 dark:text-slate-600 group-hover:scale-125 transition-transform duration-500" />

          {/* کانتینر بج‌ها (تخفیف و جدید) */}
          <div className="absolute w-full top-4 flex justify-between items-start px-4 z-10">
            {/* بج تخفیف (داینامیک) */}
            {hasDiscount && (
              <GlassBadge variant="danger" size="md">
                <span className="font-black">{e2p(product.discount)}% تخفیف</span>
              </GlassBadge>
            )}

            {/* بج محصول جدید (داینامیک) */}
            {isNew && (
              <GlassBadge variant="info" size="md" icon={<TrendingUp size={14} />}>
                <span className="font-semibold">جدید</span>
              </GlassBadge>
            )}
          </div>
        </div>

        {/* محتوای کارت */}
        <div className="flex flex-col gap-3">
          {/* نام محصول */}
          <div className="flex flex-col gap-2">
            <h2 className="font-bold text-slate-900 dark:text-slate-100 text-lg line-clamp-2">
              {product.name}
            </h2>

            {/* Rating */}
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-yellow-50 dark:bg-yellow-900/30">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {e2p(product.rating)}
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ({e2p(product.numReviews)})
              </span>
            </div>
          </div>

          {/* بخش قیمت داینامیک */}
          {isOutOfStock ? (
            <div className="flex items-center justify-center py-3 px-4 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800">
              <span className="font-semibold text-red-600 dark:text-red-400">ناموجود</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-xs">
                <DollarSign size={16} />
                <span className="font-medium">قیمت</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  {/* اگر تخفیف داشت، قیمت اصلی را خط خورده نشان بده */}
                  {hasDiscount && (
                    <span className="text-xs text-slate-500 dark:text-slate-400 line-through">
                      {sp(product.price)} تومان
                    </span>
                  )}

                  {/* قیمت نهایی (با یا بدون تخفیف) */}
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`font-black text-xl ${
                        hasDiscount
                          ? "text-green-600 dark:text-green-400"
                          : "text-gradient"
                      }`}
                    >
                      {sp(product.finalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      تومان
                    </span>
                  </div>
                </div>

                {/* Stock indicator */}
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                  <span className="text-xs font-bold text-green-600 dark:text-green-400">
                    {e2p(product.stock)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </Link>
  );
}

export default ProductCard;
