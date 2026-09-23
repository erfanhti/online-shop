"use client";

import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Category {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
  children: Category[];
}

function CategoryDropDownMenu({ closeMenu }: { closeMenu?: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<string>>(
    new Set(),
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const getData = async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (res.status === 200) setCategoryList(data?.categories || []);
      } catch (error) {
        console.error("Category Dropdown Menu Error:", error);
      }
    };
    getData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className="relative z-50 flex w-full justify-center lg:w-auto"
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={() => {
          if (!categoryList.length) return;
          setIsOpen((prev) => !prev);
        }}
        className="flex items-center gap-2 p-2 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition-all duration-300 group focus:outline-none cursor-pointer"
      >
        <Menu />
        <span>دسته بندی ها</span>
        <ChevronDown
          strokeWidth={1.5}
          className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-full max-w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl animate-in fade-in zoom-in-95 duration-200 dark:border-gray-800 dark:bg-gray-800 lg:w-[min(90vw,768px)] lg:min-w-160"
          dir="rtl"
        >
          <div className="hidden lg:grid grid-cols-1 sm:grid-cols-3 gap-6 p-5">
            <div className="flex flex-col gap-1 border-l border-gray-200 dark:border-gray-700 pl-4">
              <p className="text-xs font-bold text-gray-400 mb-2">
                دسته‌های اصلی
              </p>
              {categoryList.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onMouseEnter={() => setActiveCategoryId(category._id)}
                  onFocus={() => setActiveCategoryId(category._id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm text-right transition-colors ${
                    activeCategoryId === category._id
                      ? "bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                >
                  <span>{category.name}</span>
                  <ChevronDown size={15} className="rotate-90" />
                </button>
              ))}
            </div>
            <div className="sm:col-span-2 flex flex-col gap-3">
              {(() => {
                const activeCategory =
                  categoryList.find(
                    (category) => category._id === activeCategoryId,
                  ) ?? categoryList[0];
                if (!activeCategory) return null;
                return (
                  <>
                    <Link
                      href={`/filter?category=${activeCategory._id}`}
                      onClick={() => setIsOpen(false)}
                      className="font-bold text-sky-700 dark:text-sky-300 hover:underline"
                    >
                      مشاهده همه محصولات {activeCategory.name}
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      {activeCategory.children.map((child) => (
                        <Link
                          key={child._id}
                          href={`/filter?category=${child._id}`}
                          onClick={() => setIsOpen(false)}
                          className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-sky-50 hover:text-sky-700 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-sky-300"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
          <div className="lg:hidden p-3 flex flex-col gap-1">
            {categoryList.map((category) => {
              const isExpanded = expandedCategoryIds.has(category._id);

              return (
                <div
                  key={category._id}
                  className="border-b border-gray-100 last:border-b-0 dark:border-gray-700"
                >
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/filter?category=${category._id}`}
                      onClick={() => {
                        setIsOpen(false);
                        closeMenu?.();
                      }}
                      className="flex-1 py-3 text-right text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      {category.name}
                    </Link>
                    {category.children.length > 0 && (
                      <button
                        type="button"
                        aria-label={`نمایش زیرمجموعه‌های ${category.name}`}
                        aria-expanded={isExpanded}
                        onClick={() => {
                          setExpandedCategoryIds((previous) => {
                            const next = new Set(previous);
                            if (next.has(category._id))
                              next.delete(category._id);
                            else next.add(category._id);
                            return next;
                          });
                        }}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                      >
                        <ChevronDown
                          size={18}
                          className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        />
                      </button>
                    )}
                  </div>
                  {isExpanded && (
                    <div className="mb-2 mr-3 flex flex-col border-r-2 border-sky-100 pr-3 dark:border-sky-900">
                      {category.children.map((child) => (
                        <Link
                          key={child._id}
                          href={`/filter?category=${child._id}`}
                          onClick={() => {
                            setIsOpen(false);
                            closeMenu?.();
                          }}
                          className="py-2 text-sm text-gray-500 hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-300"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryDropDownMenu;
