//@ts-nocheck
"use client";

import { useState, useTransition } from "react";
import { ShoppingCart, Trash2, Eye, Loader2, CheckCircle2 } from "lucide-react";
import { addToCart } from "@/actions/addToCart";
import { deleteCartItem } from "@/actions/cartActions";
import AddToCartButton from "./AddToCartButton";
import { e2p, sp } from "@/utils/replaceNumbers";
import Link from "next/link";

export default function ProductActionSidebar({ product, initialInCart }) {
  const [isInCart, setIsInCart] = useState(initialInCart);
  const [isPending, startTransition] = useTransition();

  const handleAddToCart = () => {
    startTransition(async () => {
      const res = await addToCart(product._id);
      if (res?.success) setIsInCart(true);
    });
  };

  const handleRemoveFromCart = () => {
    startTransition(async () => {
      const res = await deleteCartItem(product._id);
      if (res?.success) setIsInCart(false);
    });
  };

  return (
    <div className="sticky top-24 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
      {/* بخش قیمت */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-800">
        <span className="text-gray-500 dark:text-gray-400 text-sm">
          قیمت نهایی:
        </span>
        <span className="text-2xl font-bold dark:text-white">
          {product.stock === 0 ? "-" : sp(product.finalPrice)}
          {product.stock > 0 && (
            <span className="text-sm font-normal">تومان</span>
          )}
        </span>
      </div>

      {/* وضعیت موجودی */}
      {product.stock === 0 && (
        <div className="flex items-center justify-center gap-2 text-md text-gray-400 dark:text-gray-600">
          <span>-- ناموجود --</span>
        </div>
      )}
      {product.stock < 5 && product.stock !== 0 && (
        <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
          <CheckCircle2 size={18} />
          <span>تنها {e2p(product.stock)} عدد موجود در انبار</span>
        </div>
      )}
      {product.stock > 5 && (
        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
          <CheckCircle2 size={18} />
          <span>موجود در انبار</span>
        </div>
      )}

      {/* دکمه‌های اکشن */}
      <div className="flex flex-col gap-3 mt-2">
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
                <button className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white py-3.5 rounded-xl font-medium shadow-md dark:shadow-none active:scale-95 transition-all duration-300 cursor-pointer">
                  <Eye size={20} />
                  مشاهده سبد خرید
                </button>
              </Link>
            </div>

            {/* دکمه حذف از سبد خرید */}
            <div className="col-span-1 order-1">
              <button
                onClick={handleRemoveFromCart}
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 py-3.5 rounded-xl font-medium disabled:opacity-70 shadow-md dark:shadow-none active:scale-95 transition-all duration-300 cursor-pointer"
              >
                {isPending ? (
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

      <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-3 mt-2">
        <li className="flex items-center gap-2">• تضمین سلامت فیزیکی کالا</li>
        <li className="flex items-center gap-2">• ۷ روز مهلت تست و بازگشت</li>
        <li className="flex items-center gap-2">• ارسال رایگان</li>
      </ul>
    </div>
  );
}
