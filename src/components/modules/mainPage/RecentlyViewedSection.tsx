"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Link from "next/link";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { sp, e2p } from "@/utils/replaceNumbers";
import { getRecentlyViewed } from "@/utils/recentlyViewed";
import type { RecentlyViewedProduct } from "@/utils/recentlyViewed";
import { getProductPricing } from "@/utils/productPricing";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";

export default function RecentlyViewedSection() {
  const [products, setProducts] = useState<RecentlyViewedProduct[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setProducts(getRecentlyViewed());
    setMounted(true);
  }, []);

  // قبل از mount شدن روی کلاینت چیزی رندر نمی‌کنیم تا از hydration mismatch جلوگیری بشه
  if (!mounted || products.length === 0) return null;

  return (
    <section>
      <SectionHeader
        icon={History}
        iconColor="bg-purple-500"
        title="به‌تازگی بازدید کرده‌اید"
        subtitle="محصولاتی که اخیراً مشاهده کرده‌اید"
      />

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x">
        {products.map((product) => {
          const pricing = getProductPricing(product);
          const hasDiscount = pricing.hasActiveDiscount;
          return (
            <Link
              key={product._id}
              href={`/product/${product._id}`}
              className="shrink-0 w-40 sm:w-48 snap-start group"
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700">
                <div className="relative w-full aspect-square bg-gray-50 dark:bg-gray-900 flex items-center justify-center overflow-hidden">
                  {product.images?.length > 0 ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <ImageIcon className="text-gray-300 dark:text-gray-600" />
                  )}
                  {hasDiscount && (
                    <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      {e2p(product.discount)}٪
                    </span>
                  )}
                  {hasDiscount && product.discountEndsAt && (
                    <DiscountCountdown
                      endsAt={product.discountEndsAt}
                      className="absolute bottom-2 right-2"
                    />
                  )}
                </div>
                <div className="p-3">
                  <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 line-clamp-2 mb-2 leading-5">
                    {product.name}
                  </h3>
                  {product.stock === 0 ? (
                    <span className="text-xs text-gray-400">ناموجود</span>
                  ) : (
                    <span className="text-sm font-black text-sky-600 dark:text-sky-400">
                      {sp(pricing.finalPrice)}
                      <span className="text-[10px] font-normal text-gray-400 mr-1">
                        تومان
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
