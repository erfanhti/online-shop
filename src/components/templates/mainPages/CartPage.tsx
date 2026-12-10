"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { use, useTransition, useEffect, useState } from "react";
import { ImageIcon, Minus, Plus, ShoppingCartIcon, Trash2 } from "lucide-react";
import { CartContext } from "@/context/CartContext";
import { sp } from "@/utils/replaceNumbers";
import {
  addToCart,
  decreaseCartItem,
  deleteCartItem,
} from "@/actions/cartActions";
import Image from "next/image";
import type { IProduct } from "@/models/Product";
import type { ICart } from "@/models/Cart";
import { getProductPricing } from "@/utils/productPricing";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";

type PopulatedCartItem = Omit<ICart["items"][number], "productId"> & {
  _id: string;
  productId: Omit<IProduct, "discountEndsAt"> & {
    discountEndsAt?: Date | string | null;
  };
};

interface CartPageProps {
  cartData: {
    _id: string;
    userId: string;
    items: PopulatedCartItem[];
  } | null;
}

export default function CartPage({ cartData }: CartPageProps) {
  const items = cartData?.items ?? [];
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const endTimes = items
      .map((item) => item.productId.discountEndsAt)
      .filter((value): value is Date | string => Boolean(value))
      .map((value) => new Date(value).getTime());
    if (endTimes.length === 0) return;
    const nextEnd = Math.min(...endTimes.filter((end) => end > Date.now()));
    if (!Number.isFinite(nextEnd)) return;
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.max(0, nextEnd - Date.now() + 50),
    );
    return () => window.clearTimeout(timer);
  }, [cartData?._id, now]);

  const [isPending, startTransition] = useTransition();

  const { addOptimisticCount, decreaseOptimisticCount, setCartCount } =
    use(CartContext);

  const increaseQuantity = (id: string) => {
    addOptimisticCount();

    startTransition(async () => {
      try {
        const result = await addToCart(id);

        if (!result.success) {
          setCartCount((prev) => prev - 1);
          toast.error("خطا در افزودن");
        }
      } catch {
        setCartCount((prev) => prev - 1);
        toast.error("خطا در افزودن محصول به سبد خرید");
      }
    });
  };

  const decreaseQuantity = (id: string) => {
    decreaseOptimisticCount();

    startTransition(async () => {
      try {
        const result = await decreaseCartItem(id);

        if (!result.success) {
          setCartCount((prev) => prev + 1);
          toast.error("خطا در کم کردن تعداد");
        }
      } catch {
        setCartCount((prev) => prev + 1);
        toast.error("خطا در کم کردن تعداد محصول");
      }
    });
  };

  const removeItem = (id: string) => {
    startTransition(async () => {
      try {
        const result = await deleteCartItem(id);

        if (!result.success) {
          toast.error(result.message);
        } else {
          toast.success(result.message);
        }
      } catch {
        toast.error("خطا در حذف محصول");
      }
    });
  };

  const totalPrice = items.reduce(
    (total, item) =>
      total + getProductPricing(item.productId, now).finalPrice * item.quantity,
    0,
  );

  const totalDiscount = items.reduce(
    (total, item) => total + getProductPricing(item.productId, now).savedAmount * item.quantity,
    0,
  );

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-6xl p-6 bg-gray-100 dark:bg-gray-800 rounded-full">
          <ShoppingCartIcon size={64} className="dark:text-gray-300" />
        </div>

        <h2 className="text-2xl font-bold dark:text-gray-300">
          سبد خرید شما خالی است!
        </h2>

        <Link
          href="/"
          className="px-6 py-2 mt-4 text-white transition bg-sky-700 rounded-lg hover:bg-sky-600"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  return (
    <div className="container max-w-10xl px-4 py-4 mx-auto" dir="rtl">
      <h1 className="mb-8 text-3xl font-bold dark:text-gray-300">
        سبد خرید شما
      </h1>

      <div className="flex flex-col gap-8 xl:flex-row">
        <div className="flex-col flex-1 space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col items-center justify-between p-4 transition border border-gray-200 dark:border-gray-900 bg-white dark:bg-gray-900 shadow-sm md:flex-row rounded-2xl hover:shadow-md"
            >
              <Link
                href={`/product/${item.productId._id}`}
                className="flex items-center justify-between gap-4 w-full md:w-auto dark:text-gray-300"
              >
                {item.productId.images.length > 0 ? (
                  <div className="relative aspect-video w-36 h-24">
                    <Image
                      src={item.productId.images[0].url}
                      alt={item.productId.name}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                ) : (
                  <ImageIcon
                    size={128}
                    strokeWidth={1.5}
                    className="text-gray-400"
                  />
                )}

                <div className="flex flex-col gap-2">
                  <h3 className="text-xl font-semibold dark:text-gray-300">
                    {item.productId.name}
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    قیمت : {sp(getProductPricing(item.productId, now).finalPrice)} تومان
                  </p>

                  {item.productId.discountEndsAt &&
                    getProductPricing(item.productId, now).hasActiveDiscount && (
                      <DiscountCountdown endsAt={item.productId.discountEndsAt} />
                    )}

                  <div className="flex items-center gap-4">
                    {getProductPricing(item.productId, now).hasActiveDiscount && (
                      <span className="px-2 rounded-full text-sm text-white bg-red-500">
                        % {sp(item.productId.discount)}
                      </span>
                    )}

                    {getProductPricing(item.productId, now).hasActiveDiscount && (
                      <p className="line-through text-gray-500">
                        {sp(item.productId.price)}
                      </p>
                    )}
                  </div>
                </div>
              </Link>

              <div className="flex items-center justify-between w-full mt-4 md:mt-0 md:w-auto md:gap-10">
                <div className="flex items-center bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-none">
                  <button
                    onClick={() => increaseQuantity(item.productId._id)}
                    disabled={
                      isPending || item.quantity >= item.productId.stock
                    }
                    className="p-3 dark:text-gray-300 transition hover:bg-gray-200 dark:hover:bg-gray-600 rounded-r-lg disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Plus size={18} />
                  </button>

                  <span className="w-10 text-center font-bold dark:text-gray-300">
                    {item.quantity.toLocaleString("fa-IR")}
                  </span>

                  <button
                    onClick={() => decreaseQuantity(item.productId._id)}
                    disabled={isPending}
                    className={`p-3 transition rounded-l-lg disabled:opacity-50 dark:hover:bg-gray-600 cursor-pointer ${
                      item.quantity === 1
                        ? "text-red-400 hover:bg-red-50"
                        : "dark:text-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    {item.quantity === 1 ? (
                      <Trash2 size={18} />
                    ) : (
                      <Minus size={18} />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right min-w-40">
                    <span className="block text-sm text-gray-500 dark:text-gray-400">
                      مجموع :
                    </span>

                    <span className="font-bold text-sky-500">
                      {sp(
                        getProductPricing(item.productId, now).finalPrice *
                          item.quantity,
                      )}
                      تومان
                    </span>
                  </div>

                  <button
                    onClick={() => removeItem(item.productId._id)}
                    disabled={isPending}
                    className="absolute top-3 left-3 flex justify-center items-center bg-red-50 dark:bg-red-500/30 text-red-500 dark:text-gray-300 p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-500/50 transition-all border border-red-100 dark:border-none cursor-pointer"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="w-full lg:w-87.5">
          <div className="sticky top-38 p-6 border border-gray-200 dark:border-gray-900 shadow-sm bg-white dark:bg-gray-900 rounded-2xl">
            <h3 className="mb-6 text-xl font-bold dark:text-gray-300">
              خلاصه سفارش
            </h3>

            <div className="flex justify-between pb-4 mb-4 border-b border-gray-100 dark:border-gray-700">
              <span className="dark:text-gray-300">تعداد کالاها:</span>

              <span className="font-medium dark:text-gray-300">
                {sp(totalItemsCount)} عدد
              </span>
            </div>

            <div className="flex justify-between pb-4 mb-4 border-b border-gray-100 dark:border-gray-700">
              <span className="dark:text-gray-300">مجموع تخفیف ها :</span>

              <span className="font-medium dark:text-gray-300">
                {sp(totalDiscount)} تومان
              </span>
            </div>

            <div className="flex justify-between mb-8">
              <span className="text-sm font-bold dark:text-gray-400">
                مبلغ قابل پرداخت:
              </span>

              <span className="text-lg font-bold text-green-600">
                {sp(totalPrice)} تومان
              </span>
            </div>

            <Link href="/checkout">
              <button className="w-full py-4 text-lg font-bold text-white transition-all duration-300 bg-sky-700 rounded-xl hover:bg-sky-600 hover:shadow-lg cursor-pointer">
                تایید و ادامه پرداخت
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
