"use client";

import { X } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { sp } from "@/utils/replaceNumbers";

interface Category {
  name: string;
  _id: string;
}

interface ActiveFilterChipsProps {
  categoryList: Category[];
}

type FilterLabelFunction = (value: string, categoryList: Category[]) => string;

type FilterKey = "category" | "hasDiscount" | "stock" | "minPrice" | "maxPrice";

// نگاشت پارامترهای URL به برچسب‌های خوانا برای نمایش در چیپ‌ها
const FILTER_LABELS: Partial<Record<FilterKey, FilterLabelFunction>> = {
  category: (value, categoryList) =>
    categoryList?.find((c) => c._id === value)?.name || "دسته‌بندی",
  hasDiscount: (value) => (value === "true" ? "دارای تخفیف" : "بدون تخفیف"),
  stock: (value) => (value === "true" ? "موجود" : "ناموجود"),
  minPrice: (value) => `از ${sp(value)} تومان`,
  maxPrice: (value) => `تا ${sp(value)} تومان`,
};

const IGNORED_KEYS = ["page", "sort", "view", "search"];

export default function ActiveFilterChips({
  categoryList,
}: ActiveFilterChipsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeEntries = Array.from(searchParams.entries()).filter(
    ([key, value]) =>
      !IGNORED_KEYS.includes(key as (typeof IGNORED_KEYS)[number]) && value,
  );

  if (activeEntries.length === 0) return null;

  const removeFilter = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    activeEntries.forEach(([key]) => params.delete(key));
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4 animate-in fade-in duration-300">
      {activeEntries.map(([key, value]) => {
        const labelFn = FILTER_LABELS[key];
        const label = labelFn
          ? labelFn(value, categoryList)
          : `${key}: ${value}`;

        return (
          <span
            key={key}
            className="flex items-center gap-1.5 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 text-xs font-medium pl-1.5 pr-3 py-1.5 rounded-full border border-sky-100 dark:border-sky-800/50"
          >
            {label}
            <button
              type="button"
              onClick={() => removeFilter(key)}
              className="p-0.5 rounded-full hover:bg-sky-200 dark:hover:bg-sky-800 transition-colors cursor-pointer"
              aria-label={`حذف فیلتر ${label}`}
            >
              <X size={12} />
            </button>
          </span>
        );
      })}

      {activeEntries.length > 1 && (
        <button
          type="button"
          onClick={clearAll}
          className="text-xs text-red-500 hover:text-red-600 dark:text-red-400 font-medium underline underline-offset-2 cursor-pointer mr-1"
        >
          پاک کردن همه
        </button>
      )}
    </div>
  );
}
