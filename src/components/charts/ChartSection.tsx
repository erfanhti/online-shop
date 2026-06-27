// @ts-nocheck
"use client";

import { ReactNode } from "react";
import ChartSkeleton from "./ChartSkeleton";

interface ChartSectionProps {
  title: string;
  children: ReactNode;
  loading?: boolean;
  extra?: ReactNode;
}

export default function ChartSection({
  title,
  children,
  loading = false,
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
      {loading ? <ChartSkeleton /> : children}
    </div>
  );
}
