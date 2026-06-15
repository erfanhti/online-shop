//@ts-nocheck
"use client";

import { useEffect, useState, useRef, useTransition } from "react";
import { Image, Search, X } from "lucide-react";
import { sp } from "@/utils/replaceNumbers";
import Link from "next/link";
import GlassContainer from "@/components/primitives/GlassContainer";

export default function HeaderSearch() {
  const [searchValue, setSearchValue] = useState("");
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef(null);
  const timerRef = useRef(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (event) => {
    const value = event.target.value.trimStart();
    setSearchValue(value);

    if (!value.trim()) {
      setResults([]);
      setIsOpen(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    setIsOpen(true);

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      startTransition(async () => {
        try {
          const response = await fetch(
            `/api/search?search=${encodeURIComponent(value)}`
          );
          if (response.ok) {
            const data = await response.json();
            setResults(data?.products || []);
          }
        } catch (error) {
          console.error("خطا در دریافت نتایج جستجو:", error);
        }
      });
    }, 400);
  };

  return (
    <div ref={searchRef} className="flex-1 relative group z-50">
      {/* آیکون سرچ */}
      <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-500 dark:text-slate-400">
        <Search size={20} strokeWidth={2} />
      </div>

      {/* اینپوت سرچ */}
      <input
        type="text"
        placeholder="دنبال چی میگردی؟"
        value={searchValue}
        onChange={handleSearchChange}
        onFocus={() => searchValue.trim() && setIsOpen(true)}
        className="w-full px-12 py-2.5 rounded-lg bg-white/60 dark:bg-slate-800/40 border border-white/30 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-600 dark:focus:ring-primary-500 focus:border-transparent focus:bg-white dark:focus:bg-slate-800 focus:shadow-glow-primary text-sm"
      />
      {searchValue.length > 0 && (
        <button
          onClick={() => {
            setSearchValue("");
            setResults([]);
            setIsOpen(false);
            if (timerRef.current) clearTimeout(timerRef.current);
          }}
          className="absolute inset-y-0 left-3 flex items-center cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors p-1"
          aria-label="Clear search"
        >
          <X size={18} />
        </button>
      )}

      {/* باکس نمایش نتایج */}
      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-2 rounded-xl shadow-glass-lg max-h-80 overflow-y-auto p-2 flex flex-col gap-1 text-right bg-white/70 dark:bg-slate-800/60 backdrop-blur-glass border border-white/20 dark:border-white/10 animate-glass-scale-in"
          dir="rtl"
        >
          {/* نمایش حالت در حال جستجو */}
          {isPending && timerRef.current && (
            <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400 animate-pulse">
              در حال جستجو...
            </div>
          )}

          {/* اگر لودینگ تمام شده بود و آرایه خالی بود */}
          {!isPending && results.length === 0 && (
            <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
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
                className="flex items-center gap-3 p-3 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors duration-200"
              >
                <div className="grid place-content-center w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden shrink-0">
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {!product.image && (
                    <Image size={20} className="text-slate-400 dark:text-slate-500" />
                  )}
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-200 truncate">
                    {product.name}
                  </span>
                  <span
                    className="text-xs text-green-600 dark:text-green-400 mt-1"
                    dir="ltr"
                  >
                    {sp(product.finalPrice || product.price)} تومان
                  </span>
                  {product.discount > 0 && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="line-through text-xs text-slate-500 dark:text-slate-400">
                        {sp(product.price)}
                      </span>
                      <span className="text-xs text-white bg-gradient-to-r from-primary-600 to-primary-500 rounded px-1.5 py-0.5 font-medium">
                        {sp(product.discount)}%
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}

