"use client";

import { ReactNode } from "react";
import ChartSkeleton from "./ChartSkeleton";

interface ChartSectionProps {
  title: string;
  children: ReactNode;
  loading?: boolean;
  error?: string | null;
  extra?: ReactNode;
}

export default function ChartSection({
  title,
  children,
  loading = false,
  error = null,
  extra,
}: ChartSectionProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <h2 className="text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-sky-500 rounded-full"></span>
          {title}
        </h2>
        {extra}
      </div>
      {loading ? (
        <ChartSkeleton />
      ) : error ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-red-100 bg-red-50 p-6 text-center dark:border-red-900/40 dark:bg-red-900/10">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            برای دریافت دوباره، بازهٔ زمانی را تغییر دهید.
          </p>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
