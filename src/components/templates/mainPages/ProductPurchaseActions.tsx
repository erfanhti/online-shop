"use client";

import { useState, useTransition } from "react";
import { Loader2, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import AddToCartButton from "@/components/modules/mainPage/AddToCartButton";
import { deleteCartItem } from "@/actions/cartActions";
import { e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";
import toast from "react-hot-toast";

interface HomeProduct extends Omit<IProduct, "category"> {
  category: {
    _id: string;
    name: string;
  };
}

interface ProductPurchaseActionsProps {
  product: HomeProduct;
  initialInCart: boolean;
}

export default function ProductPurchaseActions({
  product,
  initialInCart,
}: ProductPurchaseActionsProps) {
  const [isInCart, setIsInCart] = useState(initialInCart);
  const [isCartPending, startCartTransition] = useTransition();

  const outOfStock = product.stock === 0;

  const handleRemoveFromCart = () => {
    startCartTransition(async () => {
      const res = await deleteCartItem(product._id);
      if (res.success === true && res.message) {
        setIsInCart(false);
        toast.success(res.message);
      } else if (res.success === false && res.message) toast.error(res.message);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Availability */}
      <div className="flex items-center gap-2">
        {outOfStock ? (
          <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-full text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            ناموجود
          </span>
        ) : product.stock < 5 ? (
          <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-full text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            تنها {e2p(product.stock)} عدد باقی مانده
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            موجود در انبار
          </span>
        )}
      </div>

      {/* CTA buttons */}

      {!isInCart ? (
        <AddToCartButton
          productId={product._id}
          stock={product?.stock}
          setIsInCart={setIsInCart}
        />
      ) : (
        <div className="grid grid-cols-3 gap-4 animate-in fade-in zoom-in duration-300">
          {/* دکمه مشاهده سبد خرید */}
          <div className="col-span-2 order-2">
            <Link href="/cart">
              <button className="w-full flex items-center justify-center gap-2 bg-sky-700 hover:bg-sky-600 border border-transparent hover:border-transparent text-white p-4 rounded-xl font-medium active:scale-95 transition-all duration-300 cursor-pointer shadow-sm">
                <Eye size={20} />
                مشاهده سبد خرید
              </button>
            </Link>
          </div>

          {/* دکمه حذف از سبد خرید */}
          <div className="col-span-1 order-1">
            <button
              onClick={handleRemoveFromCart}
              disabled={isCartPending}
              className="w-full flex items-center justify-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 p-4 rounded-xl font-medium disabled:opacity-70 shadow-sm active:scale-95 transition-all duration-300 cursor-pointer"
            >
              {isCartPending ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Trash2 size={20} />
              )}
              حذف
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
