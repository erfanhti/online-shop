"use client";

import { useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import PriceFilter from "@/components/elements/PriceFilter";
import CategoryCombobox from "@/components/elements/CategoryCombobox";

interface Category {
  name: string;
  _id: string;
  parentId?: string | null;
}

interface FilterSectionProps {
  categoryList: Category[];
}

function getHierarchicalCategories(
  categories: Category[],
): Array<{ category: Category; level: number }> {
  const childrenByParent = new Map<string, Category[]>();
  const roots: Category[] = [];

  categories.forEach((category) => {
    if (category.parentId) {
      const children = childrenByParent.get(category.parentId) ?? [];
      children.push(category);
      childrenByParent.set(category.parentId, children);
    } else {
      roots.push(category);
    }
  });

  const result: Array<{ category: Category; level: number }> = [];
  const visit = (category: Category, level: number) => {
    result.push({ category, level });
    (childrenByParent.get(category._id) ?? []).forEach((child) =>
      visit(child, level + 1),
    );
  };
  roots.forEach((root) => visit(root, 0));
  return result;
}

function FilterSection({ categoryList }: FilterSectionProps) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(name, value);
      else params.delete(name);
      params.set("page", "1");
      return params.toString();
    },
    [searchParams],
  );

  const filterChangeHandler = (name: string, value: string) => {
    const queryString = createQueryString(name, value);
    router.replace(`${pathName}?${queryString}`, { scroll: false });
  };

  const clearFiltersHandler = () => {
    const params = new URLSearchParams(searchParams.toString());
    Array.from(params.keys()).forEach((key) => {
      if (key !== "search" && key !== "page") params.delete(key);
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
      .replace(/page=[^&]*&?/, "").length > 0;

  const selectWrapper = "flex flex-col gap-2";
  const selectTagStyle =
    "w-full bg-white border border-gray-200 text-gray-600 text-sm rounded-xl p-2 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all cursor-pointer shadow-md hover:border-gray-300 dark:bg-gray-700! dark:border-gray-600 dark:text-gray-300";

  return (
    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-xl shadow-md border-r-4  border-r-sky-600">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-end">
        {/* دسته بندی */}
        <div className={selectWrapper}>
          <label className="text-xs font-bold text-gray-400 dark:text-gray-300 mr-1 uppercase">
            دسته بندی
          </label>
          <CategoryCombobox
            id="product-category-filter"
            categories={categoryList}
            value={searchParams.get("category") ?? ""}
            emptyLabel="همه محصولات"
            onChange={(nextValue) => filterChangeHandler("category", nextValue)}
            className="shadow-md rounded-xl"
          />
        </div>

        {/* وضعیت نمایش و موجودی (گروه شده در یک ستون برای نظم بیشتر) */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          <div className={selectWrapper}>
            <label className="text-xs font-bold text-gray-400 dark:text-gray-300 mr-1 uppercase">
              وضعیت نمایش
            </label>
            <select
              className={selectTagStyle}
              value={searchParams.get("isActive") ?? ""}
              onChange={(e) => filterChangeHandler("isActive", e.target.value)}
            >
              <option value="">همه</option>
              <option value="true">فعال</option>
              <option value="false">غیرفعال</option>
            </select>
          </div>
          <div className={selectWrapper}>
            <label className="text-xs font-bold text-gray-400 dark:text-gray-300 mr-1 uppercase">
              موجودی
            </label>
            <select
              className={selectTagStyle}
              value={searchParams.get("stock") ?? ""}
              onChange={(e) => filterChangeHandler("stock", e.target.value)}
            >
              <option value="">همه</option>
              <option value="true">موجود</option>
              <option value="false">ناموجود</option>
            </select>
          </div>
        </div>

        {/* بخش قیمت */}
        <div className="lg:col-span-1">
          <PriceFilter />
        </div>
      </div>

      {/* بخش پایینی: دکمه‌ها */}
      <div className="flex justify-between items-center mt-8">
        <div className="text-xs text-gray-400 dark:text-gray-300 font-medium">
          {hasFilter ? "فیلترها اعمال شده‌اند" : "بدون فیلتر فعال"}
        </div>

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

export default FilterSection;
