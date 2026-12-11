"use client";

import type { ChangeEvent } from "react";
import { useEffect, useState, useRef, useTransition } from "react";
import { useParams } from "next/navigation";
import { Image as ImageIcon, Search, X } from "lucide-react";
import Image from "next/image";
import { sp } from "@/utils/replaceNumbers";
import Link from "next/link";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { useDiscountClock } from "@/hooks/useDiscountClock";
import { getProductPricing } from "@/utils/productPricing";

interface SearchProduct {
  _id: string;
  name: string;
  price: number;
  finalPrice?: number;
  discount: number;
  discountEndsAt?: string | null;
  stock: number;
  images?: Array<{ url: string }>;
}

interface SearchResponse {
  products?: SearchProduct[];
}

export default function HeaderSearch() {
  const [searchValue, setSearchValue] = useState<string>("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const nearestDiscountEnd = results
    .map((product) => product.discountEndsAt)
    .filter((value): value is string => Boolean(value))
    .sort(
      (left, right) => new Date(left).getTime() - new Date(right).getTime(),
    )[0];
  const pricingNow = useDiscountClock(nearestDiscountEnd);

  const searchRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const params = useParams();

  const [isPending, startTransition] = useTransition();

  // ۱. بستن مودال سرچ در صورت کلیک بیرون از باکس
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setResults([]);
    setIsOpen(false);
    setSearchValue("");
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [params]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value.trimStart();
    setSearchValue(value);

    // اگر ورودی خالی شد، نتایج را پاک کن و باکس را ببند
    if (!value.trim()) {
      setResults([]);
      setIsOpen(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    setIsOpen(true);

    // پاک کردن تایمر قبلی (Debounce)
    if (timerRef.current) clearTimeout(timerRef.current);

    // تنظیم تایمر جدید برای جلوگیری از رگبار ریکوئست
    timerRef.current = setTimeout(() => {
      startTransition(async () => {
        try {
          const response = await fetch(
            `/api/search?search=${encodeURIComponent(value)}`,
          );
          if (response.ok) {
            const data: SearchResponse = await response.json();
            setResults(data?.products || []);
          }
        } catch (error) {
          console.error("خطا در دریافت نتایج جستجو:", error);
        }
      });
    }, 400);
  };

  return (
    <div ref={searchRef} className="flex w-full flex-1 relative group z-50">
      {/* آیکون سرچ */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none dark:text-gray-300">
        <Search size={24} strokeWidth={1.5} />
      </div>

      {/* اینپوت سرچ */}
      <input
        type="text"
        placeholder="دنبال چی میگردی؟"
        value={searchValue}
        onChange={handleSearchChange}
        onFocus={() => searchValue.trim() && setIsOpen(true)}
        className="block w-full px-11! dark:bg-gray-800! shadow-lg"
      />
      {searchValue.length > 0 && (
        <div
          className="absolute inset-y-0 left-3 flex items-center  cursor-pointer text-gray-600 dark:text-gray-300 font-bold transition-colors duration-200 hover:text-gray-800 dark:hover:text-gray-200 text-2xl"
          onClick={() => {
            setSearchValue("");
            setResults([]);
            setIsOpen(false);
            if (timerRef.current) clearTimeout(timerRef.current);
          }}
        >
          <X />
        </div>
      )}

      {/* باکس نمایش نتایج */}
      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl max-h-80 overflow-y-auto p-2 flex flex-col gap-1 text-right"
          dir="rtl"
        >
          {/* نمایش حالت در حال جستجو با isPending */}
          {isPending && timerRef.current && (
            <div className="p-4 text-center text-sm text-gray-500 animate-pulse">
              در حال جستجو...
            </div>
          )}

          {/* اگر لودینگ تمام شده بود و آرایه خالی بود */}
          {!isPending && results.length === 0 && (
            <div className="p-4 text-center text-sm text-gray-500">
              محصولی پیدا نشد.
            </div>
          )}

          {/* رندر کردن محصولات */}
          {!isPending &&
            results.map((product) => (
              <Link
                key={product._id}
                href={`/product/${product._id}`}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl transition-colors duration-200"
              >
                <div className="relative grid place-content-center w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-lg overflow-hidden shrink-0">
                  {product.images?.[0]?.url ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon size={20} className="dark:text-gray-300" />
                  )}
                </div>
                {product.stock < 1 ? (
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                      {product.name}
                    </span>
                    <span className="mx-auto text-gray-400">---ناموجود---</span>
                  </div>
                ) : (
                  <div className="flex flex-col flex-1 min-w-0 gap-1">
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                          {product.name}
                        </span>
                        <span
                          className="text-xs text-emerald-600 dark:text-emerald-400"
                          dir="ltr"
                        >
                          {sp(
                            getProductPricing(product, pricingNow).finalPrice,
                          )}{" "}
                          تومان
                        </span>
                      </div>
                      {getProductPricing(product, pricingNow)
                        .hasActiveDiscount &&
                        product.discountEndsAt && (
                          <div className="">
                            <DiscountCountdown
                              endsAt={product.discountEndsAt}
                            />
                          </div>
                        )}
                    </div>

                    {product.discount > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="line-through text-xs dark:text-gray-300">
                          {sp(product.price)}
                        </span>
                        {product.discount > 0 && (
                          <span className="text-xs text-white bg-red-400 rounded-md py-0.5 px-1.5">
                            {sp(product.discount)}% تخفیف
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
