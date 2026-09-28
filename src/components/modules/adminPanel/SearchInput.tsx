"use client";

import { X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface SearchInputProps {
  placeholder?: string;
}

function SearchInput({ placeholder = "جستجوی نام محصول ..." }: SearchInputProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const isFirstRender = useRef(true);

  const [searchValue, setSearchValue] = useState(
    searchParams.get("search") ?? "",
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const delayDebounce = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (searchValue) {
        params.set("search", searchValue);
        params.set("page", "1");
      } else {
        params.delete("search");
        params.delete("page");
      }
      router.push(`${pathName}?${params.toString()}`);
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchValue]);

  return (
    <div className="relative w-full mb-4 group">
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <svg
          className="h-6 w-6 text-gray-400 dark:text-gray-300 group-focus-within:text-sky-600/50 dark:group-focus-within:text-gray-300 transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      <input
        type="text"
        dir="rtl"
        value={searchValue}
        placeholder={placeholder}
        onChange={(e) => setSearchValue(e.target.value)}
        className="block w-full px-11! py-3 bg-white border border-slate-200 rounded-xl text-sm placeholder:text-gray-400 placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-sky-600/30 focus:border-sky-600 shadow-md transition-all text-slate-700 dark:border-gray-500"
      />
      {searchValue.length > 0 && (
        <div
          className="absolute inset-y-0 left-3 flex items-center  cursor-pointer text-gray-600 dark:text-gray-300 font-bold transition-colors duration-200 hover:text-gray-900 dark:hover:text-gray-200 text-2xl"
          onClick={() => setSearchValue("")}
        >
          <X />
        </div>
      )}
    </div>
  );
}

export default SearchInput;
