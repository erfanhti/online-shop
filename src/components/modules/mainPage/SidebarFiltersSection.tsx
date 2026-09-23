"use client";

import { useCallback, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import PriceFilter from "@/components/elements/PriceFilter";
import FilterAccordion from "./FilterAccordion";
import { e2p } from "@/utils/replaceNumbers";
import { ChevronDown } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  parentId?: string | null;
}

interface FilterCounts {
  category?: Record<string, number>;
  discount?: Record<string, number>;
  stock?: Record<string, number>;
}

interface SidebarFiltersSectionProps {
  categoryList: Category[];
  filterCounts?: FilterCounts;
}

function SidebarFiltersSection({
  categoryList,
  filterCounts = {},
}: SidebarFiltersSectionProps) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const categoryCounts = filterCounts?.category ?? {};
  const discountCounts = filterCounts?.discount ?? {};
  const stockCounts = filterCounts?.stock ?? {};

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
      if (
        key !== "search" &&
        key !== "page" &&
        key !== "sort" &&
        key !== "view"
      )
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
      .replace(/view=[^&]*&?/, "")
      .replace(/page=[^&]*&?/, "").length > 0;

  const optionRow =
    "flex items-center justify-between w-full px-1 py-2 text-sm rounded-lg cursor-pointer transition-colors";

  const currentCategory = searchParams?.get("category") || "";
  const currentDiscount = searchParams?.get("hasDiscount") || "";
  const currentStock = searchParams?.get("stock") || "";

  return (
    <div className="flex flex-col gap-1 max-h-150 overflow-y-auto no-scrollbar">
      {/* قیمت */}
      <FilterAccordion title="محدوده قیمت">
        <PriceFilter />
      </FilterAccordion>

      {/* دسته بندی */}
      <FilterAccordion title="دسته بندی" defaultOpen={true}>
        <div className="flex flex-col gap-0.5 max-h-56 overflow-y-auto no-scrollbar">
          <button
            type="button"
            onClick={() => filterChangeHandler("category", "")}
            className={`${optionRow} ${
              currentCategory === ""
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>همه محصولات</span>
          </button>
          <CategoryFilterTree
            nodes={buildCategoryTree(categoryList)}
            currentCategory={currentCategory}
            categoryCounts={categoryCounts}
            onSelect={(id) => filterChangeHandler("category", id)}
          />
        </div>
      </FilterAccordion>

      {/* وضعیت تخفیف */}
      <FilterAccordion title="وضعیت تخفیف">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => filterChangeHandler("hasDiscount", "")}
            className={`${optionRow} ${
              currentDiscount === ""
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>همه</span>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("hasDiscount", "true")}
            className={`${optionRow} ${
              currentDiscount === "true"
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>تخفیف دارد</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
              {e2p(discountCounts["true"] || 0)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("hasDiscount", "false")}
            className={`${optionRow} ${
              currentDiscount === "false"
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>تخفیف ندارد</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
              {e2p(discountCounts["false"] || 0)}
            </span>
          </button>
        </div>
      </FilterAccordion>

      {/* موجودی */}
      <FilterAccordion title="موجودی">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => filterChangeHandler("stock", "")}
            className={`${optionRow} ${
              currentStock === ""
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>همه</span>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("stock", "true")}
            className={`${optionRow} ${
              currentStock === "true"
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>موجود</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
              {e2p(stockCounts["true"] || 0)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => filterChangeHandler("stock", "false")}
            className={`${optionRow} ${
              currentStock === "false"
                ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold"
                : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"
            }`}
          >
            <span>ناموجود</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
              {e2p(stockCounts["false"] || 0)}
            </span>
          </button>
        </div>
      </FilterAccordion>

      <div className="pt-3">
        <button
          type="button"
          onClick={clearFiltersHandler}
          disabled={!hasFilter}
          className={`flex items-center justify-center gap-1 w-full p-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer disabled:cursor-not-allowed border border-red-100 dark:border-red-700/80 disabled:border-gray-100 dark:disabled:border-gray-500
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

interface CategoryTreeNode {
  category: Category;
  children: CategoryTreeNode[];
}

function buildCategoryTree(categories: Category[]): CategoryTreeNode[] {
  const nodes = new Map<string, CategoryTreeNode>();
  categories.forEach((category) =>
    nodes.set(category._id, { category, children: [] }),
  );
  const roots: CategoryTreeNode[] = [];
  categories.forEach((category) => {
    const node = nodes.get(category._id);
    if (!node) return;
    if (category.parentId && nodes.has(category.parentId))
      nodes.get(category.parentId)?.children.push(node);
    else roots.push(node);
  });
  return roots;
}

interface CategoryFilterTreeProps {
  nodes: CategoryTreeNode[];
  currentCategory: string;
  categoryCounts: Record<string, number>;
  onSelect: (id: string) => void;
}

function CategoryFilterTree({
  nodes,
  currentCategory,
  categoryCounts,
  onSelect,
}: CategoryFilterTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const optionRow =
    "flex items-center justify-between w-full px-1 py-2 text-sm rounded-lg cursor-pointer transition-colors";
  return (
    <div className="flex flex-col gap-1">
      {nodes.map((node) => {
        const isExpanded = expanded.has(node.category._id);
        const isActive = currentCategory === node.category._id;
        return (
          <div key={node.category._id}>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onSelect(node.category._id)}
                className={`${optionRow} ${isActive ? "bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 font-bold" : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"}`}
              >
                <span className="font-semibold">{node.category.name}</span>
                <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                  {e2p(categoryCounts[node.category._id] || 0)}
                </span>
              </button>
              {node.children.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((old) => {
                      const next = new Set(old);
                      if (next.has(node.category._id))
                        next.delete(node.category._id);
                      else next.add(node.category._id);
                      return next;
                    })
                  }
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-expanded={isExpanded}
                >
                  <ChevronDown
                    size={16}
                    className={isExpanded ? "rotate-180" : ""}
                  />
                </button>
              )}
            </div>
            {isExpanded && (
              <div className="mr-3 border-r border-sky-100 pr-2 dark:border-sky-900">
                <CategoryFilterTree
                  nodes={node.children}
                  currentCategory={currentCategory}
                  categoryCounts={categoryCounts}
                  onSelect={onSelect}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
