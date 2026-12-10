"use client";
import Link from "next/link";
import { Star, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";
import { getProductPricing } from "@/utils/productPricing";
import { useDiscountClock } from "@/hooks/useDiscountClock";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";

interface RelatedProduct extends Omit<IProduct, "category" | "discountEndsAt"> {
  discountEndsAt?: Date | string | null;
  category: { _id: string; name: string };
}

interface RelatedProductsProps {
  products: RelatedProduct[];
}

function RelatedProductCard({ product }: { product: RelatedProduct }) {
  const now = useDiscountClock(product.discountEndsAt);
  const pricing = getProductPricing(product, now);

  return (
    <Link href={`/product/${product._id}`}>
      <div className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-400 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800">
        <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-700">
          {product.images?.length > 0 ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-400 group-hover:scale-105"
            />
          ) : (
            <ImageIcon size={80} className="text-gray-400 dark:text-gray-600" />
          )}
          {pricing.hasActiveDiscount && (
            <span className="absolute right-2 top-2 rounded-lg bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
              {e2p(product.discount)}٪
            </span>
          )}
          {pricing.hasActiveDiscount && product.discountEndsAt && (
            <DiscountCountdown endsAt={product.discountEndsAt} className="absolute bottom-2 right-2" />
          )}
        </div>
        <div className="p-3">
          <h3 className="mb-2 line-clamp-2 text-sm font-bold leading-5 text-gray-800 dark:text-gray-200">
            {product.name}
          </h3>
          <div className="mb-2 flex items-center gap-1">
            <Star size={11} className="fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-gray-500 dark:text-gray-400">{e2p(product.rating)}</span>
          </div>
          {product.stock === 0 ? (
            <span className="text-xs text-gray-400">ناموجود</span>
          ) : (
            <>
              {pricing.hasActiveDiscount && (
                <span className="block text-xs text-gray-400 line-through">{e2p(product.price)}</span>
              )}
              <span className="text-sm font-black text-sky-600 dark:text-sky-400">
                {e2p(pricing.finalPrice)}
                <span className="mr-1 text-xs font-normal text-gray-400">تومان</span>
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products?.length) return null;

  return (
    <section className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
      <div className="mb-5 flex items-center gap-3">
        <span className="h-7 w-1.5 rounded-full bg-sky-500" />
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
          محصولات مرتبط
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => (
          <RelatedProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
