import Link from "next/link";
import { Star, ImageIcon } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import Image from "next/image";

import type { IProduct } from "@/models/Product";

interface RelatedProduct extends Omit<IProduct, "category"> {
  category: {
    _id: string;
    name: string;
  };
}

interface RelatedProductsProps {
  products: RelatedProduct[];
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
      <div className="flex items-center gap-3 mb-5">
        <span className="w-1.5 h-7 bg-sky-500 rounded-full"></span>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
          محصولات مرتبط
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {products.map((product) => (
          <Link key={product._id} href={`/product/${product._id}`}>
            <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-400 hover:-translate-y-1">
              {/* Image */}
              <div className="relative aspect-4/3 bg-gray-50 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                {product?.images?.length > 0 ? (
                  <Image
                    src={product.images[0].url}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-400"
                  />
                ) : (
                  <ImageIcon
                    size={80}
                    className="text-gray-400 dark:text-gray-600 group-hover:scale-105 transition-transform duration-400"
                  />
                )}
                {product.discount > 0 && (
                  <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-lg">
                    {e2p(product.discount)}٪
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-3">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 line-clamp-2 mb-2 leading-5">
                  {product.name}
                </h3>
                <div className="flex items-center gap-1 mb-2">
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {e2p(product.rating)}
                  </span>
                </div>
                <div>
                  {product.stock === 0 ? (
                    <span className="text-xs text-gray-400">ناموجود</span>
                  ) : (
                    <>
                      {product.discount > 0 && (
                        <span className="text-xs text-gray-400 line-through block">
                          {e2p(product.price)}
                        </span>
                      )}
                      <span className="text-sm font-black text-sky-600 dark:text-sky-400">
                        {e2p(product.finalPrice)}
                        <span className="text-xs font-normal text-gray-400 mr-1">
                          تومان
                        </span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
