"use client";

import { useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { sp } from "@/utils/replaceNumbers";

interface TopFilterSectionProps {
  totalCount: number;
}

function TopFilterSection({ totalCount }: TopFilterSectionProps) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get("sort") || "newest";

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      params.set("page", "1");
      return params.toString();
    },
    [searchParams],
  );

  const sortChangeHandler = (sortValue: string) => {
    const queryString = createQueryString("sort", sortValue);
    router.replace(`${pathName}?${queryString}`, { scroll: false });
  };

  type SortId =
    "newest" | "price_desc" | "price_asc" | "discount_desc" | "sales_desc";

  interface SortOptions {
    id: SortId;
    label: string;
  }

  const sortOptions: SortOptions[] = [
    { id: "newest", label: "جدیدترین" },
    { id: "price_desc", label: "بالاترین قیمت" },
    { id: "price_asc", label: "کمترین قیمت" },
    { id: "discount_desc", label: "بیشترین تخفیف" },
    { id: "sales_desc", label: "پرفروش ترین" },
  ];

  return (
    <div className="flex items-center gap-4 ">
      {/* آیکون و عنوان بخش */}
      <div className="hidden lg:flex items-center gap-1 dark:text-gray-400 text-sm font-medium whitespace-nowrap">
        <ArrowUpDown className="w-4 h-4" />
        <span>مرتب‌سازی براساس :</span>
      </div>

      {/* لیست دکمه‌ها */}
      <ul className="flex items-center gap-2">
        {sortOptions.map((option) => {
          const isActive = currentSort === option.id;
          return (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => sortChangeHandler(option.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-sky-600 text-white shadow-sm shadow-sky-100 dark:shadow-none"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {option.label}
              </button>
            </li>
          );
        })}
        <div className="max-xl:absolute max-xl:top-2 max-xl:left-20 text-xs text-sky-600 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1">
          <span>{sp(totalCount)}</span>
          <span>محصول </span>
        </div>
      </ul>
    </div>
  );
}

export default TopFilterSection;
