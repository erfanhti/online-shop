//@ts-nocheck
"use client";

import { useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import PriceFilter from "@/components/elements/PriceFilter";

function SidebarFiltersSection({ categoryList }) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name, value) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(name, value);
      else params.delete(name);
      params.set("page", "1");
      return params.toString();
    },
    [searchParams],
  );

  const filterChangeHandler = (name, value) => {
    const queryString = createQueryString(name, value);
    router.replace(`${pathName}?${queryString}`, { scroll: false });
  };

  const clearFiltersHandler = () => {
    const params = new URLSearchParams(searchParams.toString());
    Array.from(params.keys()).forEach((key) => {
      if (key !== "search" && key !== "page" && key !== "sort")
        params.delete(key);
    });
    router.push(
      params.toString() ? `${pathName}?${params.toString()}` : pathName,
      { scroll: false },
    );
  };

  const hasFilter =
    searchParams
      .toString()
      .replace(/search=[^&]*&?/, "")
      .replace(/sort=[^&]*&?/, "")
      .replace(/page=[^&]*&?/, "").length > 0;

  const selectWrapper = "flex flex-col gap-2";
  const selectTagStyle =
    "w-full bg-white border border-gray-200 text-gray-600 text-sm rounded-xl p-2 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer shadow-sm hover:border-gray-300 dark:bg-gray-600! dark:border-gray-600 dark:text-gray-300";
  return (
    <div className="flex flex-col gap-4">
      <PriceFilter />

      <div className={selectWrapper}>
        <label className="text-xs font-bold text-gray-400 dark:text-gray-300 mr-1 uppercase">
          دسته بندی
        </label>
        <div className="relative">
          <select
            className={selectTagStyle}
            value={searchParams?.get("category") || ""}
            onChange={(e) => filterChangeHandler("category", e.target.value)}
          >
            <option value="">همه محصولات</option>
            {categoryList?.map((i) => (
              <option key={i._id} value={i._id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={selectWrapper}>
        <label className="text-xs font-bold text-gray-400 dark:text-gray-300 mr-1">
          وضعیت تخفیف
        </label>
        <select
          className={selectTagStyle}
          value={searchParams?.get("hasDiscount") || ""}
          onChange={(e) => filterChangeHandler("hasDiscount", e.target.value)}
        >
          <option value="">همه</option>
          <option value="true">تخفیف دارد</option>
          <option value="false">تخفیف ندارد</option>
        </select>
      </div>
      <div className={selectWrapper}>
        <label className="text-xs font-bold text-gray-400 dark:text-gray-300 mr-1 uppercase">
          موجودی
        </label>
        <select
          className={selectTagStyle}
          value={searchParams?.get("stock") || ""}
          onChange={(e) => filterChangeHandler("stock", e.target.value)}
        >
          <option value="">همه</option>
          <option value="true">موجود</option>
          <option value="false">ناموجود</option>
        </select>
      </div>
      <div>
        <button
          type="button"
          onClick={clearFiltersHandler}
          disabled={!hasFilter}
          className={`flex items-center gap-1 p-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer disabled:cursor-not-allowed border border-red-100 dark:border-red-700/80 disabled:border-gray-100 dark:disabled:border-gray-500
            ${
              hasFilter
                ? "bg-red-50 dark:bg-red-700/40 text-red-500 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-700/50 dark:border-red-700/50"
                : "bg-gray-50 dark:bg-gray-700 text-gray-300 dark:text-gray-500 cursor-not-allowed"
            }`}
        >
          <span>پاکسازی تمام فیلترها</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default SidebarFiltersSection;
