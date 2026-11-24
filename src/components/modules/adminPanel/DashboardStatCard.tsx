"use client";

import { ReactNode } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";

interface StatCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  iconBg: string;
  growth?: number;
  subtitle?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  iconBg,
  growth,
  subtitle,
}: StatCardProps) {
  const isPositive = growth !== undefined && growth >= 0;

  return (
    <div className="min-w-0 bg-white dark:bg-gray-800 p-3 sm:p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col gap-3">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className={`shrink-0 p-2 sm:p-3 rounded-xl ${iconBg} dark:bg-gray-700`}>
          {icon}
        </div>
        <div className="flex min-w-0 flex-wrap items-start justify-end gap-1">
          {growth !== undefined && (
            <span
              className={`flex shrink-0 items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
                isPositive
                  ? "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                  : "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400"
              }`}
            >
              {isPositive ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              {e2p(Math.abs(growth))}٪
            </span>
          )}
          {subtitle && (
            <p className="min-w-0 wrap-break-word text-left text-xs text-gray-400 dark:text-gray-500 mt-1 sm:text-right">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1">
        <p className="min-w-0 wrap-break-word text-xs sm:text-sm text-gray-500 dark:text-gray-400">{title} :</p>
        <h3 className="min-w-0 whitespace-nowrap text-base sm:text-2xl font-black text-gray-800 dark:text-gray-200">
          {value}
        </h3>
      </div>
    </div>
  );
}
