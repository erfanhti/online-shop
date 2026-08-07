"use client";

import { e2p } from "@/utils/replaceNumbers";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

type TPages = (number | "...")[];

function Pagination({ currentPage, totalPages }: PaginationProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const changePage = (newPage: number): void => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const getVisiblePages = (): TPages => {
    const pages: TPages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 4) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (currentPage < totalPages - 3) pages.push("...");
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }
    return pages;
  };

  const visiblePages = getVisiblePages();
  return (
    <div className="flex justify-center items-center gap-2 py-5 drop-shadow-lg">
      <button
        disabled={currentPage === 1}
        onClick={() => changePage(currentPage - 1)}
        className=" bg-sky-50 dark:bg-sky-800 text-sky-600 dark:text-sky-100 px-2.5 py-1 rounded-xl hover:bg-sky-100 dark:hover:bg-sky-700 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        قبلی
      </button>
      <div className="flex gap-1">
        {visiblePages.map((page, index) =>
          page === "..." ? (
            <span key={`ellipsis-${index}`} className="px-3 py-1 text-gray-500">
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => changePage(page)}
              className={`px-3 py-1 rounded-xl cursor-pointer transition-all ${currentPage === page ? "bg-sky-700 text-white" : "bg-white dark:bg-gray-500 hover:bg-sky-100 dark:hover:bg-gray-400 dark:text-gray-300 dark:hover:text-gray-800"}`}
            >
              {e2p(page)}
            </button>
          ),
        )}
      </div>
      <button
        disabled={currentPage === totalPages}
        onClick={() => changePage(currentPage + 1)}
        className="bg-sky-50 dark:bg-sky-800 text-sky-600 dark:text-sky-100 px-2.5 py-1 rounded-xl hover:bg-sky-100 dark:hover:bg-sky-700 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        بعدی
      </button>
    </div>
  );
}

export default Pagination;
