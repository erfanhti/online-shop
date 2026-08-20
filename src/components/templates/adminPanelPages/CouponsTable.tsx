"use client";

import { useState, useTransition, useCallback } from "react";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
} from "lucide-react";
import { getCouponsForDashboard } from "@/actions/dashboardActions";
import { e2p } from "@/utils/replaceNumbers";
import type { ICoupon } from "@/models/Coupon";

// ─── helpers ─────────────────────────────────────────────────────────────────
function isExpired(c: SerializedCoupon) {
  return c.expiresAt && new Date(c.expiresAt) < new Date();
}
function isExhausted(c: SerializedCoupon) {
  return c.maxUse && c.used >= c.maxUse;
}
function getStatus(c: SerializedCoupon) {
  if (!c.isActive)
    return {
      label: "غیرفعال",
      cls: "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
    };
  if (isExpired(c))
    return {
      label: "منقضی",
      cls: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400",
    };
  if (isExhausted(c))
    return {
      label: "تمام‌شده",
      cls: "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400",
    };
  return {
    label: "فعال",
    cls: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  };
}

// ─── SortIcon ────────────────────────────────────────────────────────────────

interface SortIconProps {
  col: string;
  sortBy: string;
  sortDir: string;
}

function SortIcon({ col, sortBy, sortDir }: SortIconProps) {
  if (sortBy !== col)
    return <ChevronsUpDown size={13} className="opacity-40" />;
  return sortDir === "desc" ? (
    <ChevronDown size={13} />
  ) : (
    <ChevronUp size={13} />
  );
}

// ─── UsageBar ────────────────────────────────────────────────────────────────

interface UsageBarProps {
  used: number;
  maxUse?: number | null;
}

function UsageBar({ used, maxUse }: UsageBarProps) {
  if (!maxUse) return null;
  const pct = Math.round((used / maxUse) * 100);
  return (
    <div className="w-20 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${
          pct >= 90
            ? "bg-red-500"
            : pct >= 60
              ? "bg-yellow-500"
              : "bg-green-500"
        }`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────
interface CouponsTableProps {
  initialData: {
    coupons: SerializedCoupon[];
    total: number;
    totalPages: number;
  };
}

export type SerializedCoupon = Omit<
  ICoupon,
  "expiresAt" | "createdAt" | "updatedAt"
> & {
  expiresAt: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export default function CouponsTable({ initialData }: CouponsTableProps) {
  const [data, setData] = useState(initialData);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const fetchData = useCallback(
    ({ newSortBy = sortBy, newSortDir = sortDir, newPage = page } = {}) => {
      startTransition(async () => {
        const result = await getCouponsForDashboard({
          sortBy: newSortBy,
          sortDir: newSortDir,
          page: newPage,
          limit: 8,
        });
        setData(result);
      });
    },
    [sortBy, sortDir, page],
  );

  const handleSort = (col: string) => {
    const newDir = sortBy === col && sortDir === "desc" ? "asc" : "desc";
    setSortBy(col);
    setSortDir(newDir);
    fetchData({ newSortBy: col, newSortDir: newDir, newPage: 1 });
  };

  const handlePage = (p: number) => {
    setPage(p);
    fetchData({ newPage: p });
  };

  const { coupons, total, totalPages } = data;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      {/* Header */}
      <div className=" mb-5">
        <h2 className="text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-sky-500 rounded-full"></span>
          کدهای تخفیف
          <span className="text-xs font-normal text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
            {e2p(total)} کد
          </span>
        </h2>
      </div>

      {/* Loading indicator */}
      {isPending && (
        <div className="flex items-center gap-2 text-xs text-sky-600 mb-3">
          <RefreshCw size={12} className="animate-spin" />
          در حال بارگذاری...
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm text-right">
          <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400">
            <tr className="[&_th]:px-4 [&_th]:py-3 [&_th]:font-semibold [&_th]:text-xs [&_th]:whitespace-nowrap">
              <th>
                <button
                  onClick={() => handleSort("code")}
                  className="flex items-center gap-1 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200"
                >
                  کد تخفیف
                  <SortIcon col="code" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
              <th>
                <button
                  onClick={() => handleSort("percent")}
                  className="flex items-center gap-1 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200"
                >
                  درصد
                  <SortIcon col="percent" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
              <th>استفاده شده</th>
              <th>حداکثر</th>
              <th>
                <button
                  onClick={() => handleSort("expiresAt")}
                  className="flex items-center gap-1 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200"
                >
                  انقضا
                  <SortIcon col="expiresAt" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
              <th>وضعیت</th>
              <th>
                <button
                  onClick={() => handleSort("createdAt")}
                  className="flex items-center gap-1 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200"
                >
                  تاریخ ساخت
                  <SortIcon col="createdAt" sortBy={sortBy} sortDir={sortDir} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {coupons.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-gray-400 text-sm"
                >
                  کدی یافت نشد
                </td>
              </tr>
            ) : (
              coupons.map((c) => {
                const status = getStatus(c);
                return (
                  <tr
                    key={c._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors [&_td]:px-4 [&_td]:py-3 [&_td]:whitespace-nowrap"
                  >
                    <td>
                      <span className="font-mono font-bold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg text-xs tracking-wider">
                        {c.code}
                      </span>
                    </td>
                    <td>
                      <span className="font-bold text-sky-600 dark:text-sky-400">
                        {e2p(c.percent)}٪
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <span className="text-gray-700 dark:text-gray-300 text-xs font-bold">
                          {e2p(c.used)} بار
                        </span>
                        <UsageBar used={c.used} maxUse={c.maxUse} />
                      </div>
                    </td>
                    <td className="text-gray-500 dark:text-gray-400 text-xs">
                      {c.maxUse ? e2p(c.maxUse) + " بار" : "نامحدود"}
                    </td>
                    <td className="text-gray-500 dark:text-gray-400 text-xs">
                      {c.expiresAt
                        ? e2p(new Date(c.expiresAt).toLocaleDateString("fa-IR"))
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${status.cls}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="text-gray-400 text-xs">
                      {c.createdAt
                        ? e2p(new Date(c.createdAt).toLocaleDateString("fa-IR"))
                        : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-gray-400">
            صفحه {e2p(page)} از {e2p(totalPages)}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || isPending}
              onClick={() => handlePage(page - 1)}
              className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              <ChevronRight size={14} />
            </button>
            <button
              disabled={page >= totalPages || isPending}
              onClick={() => handlePage(page + 1)}
              className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              <ChevronLeft size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
