"use client";

import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Category {
  _id: string;
  name: string;
}

function CategoryDropDownMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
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
    <div className="relative z-50 flex justify-center" ref={dropdownRef}>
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
          className="absolute mt-2 min-w-56! px-4 top-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl flex flex-col gap-3 text-center divide-y divide-gray-300 dark:divide-gray-700 animate-in fade-in zoom-in-95 duration-200"
          dir="rtl"
        >
          <div className="flex flex-col dark:text-gray-300 divide-y divide-gray-200 dark:divide-gray-700 ">
            {categoryList?.map((cat) => (
              <Link
                key={cat._id}
                onClick={() => setIsOpen(false)}
                href={`/filter?category=${cat._id}`}
                className="py-4 hover:text-sky-600 transition-colors duration-200"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryDropDownMenu;
