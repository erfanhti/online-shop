"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import Link from "next/link";
import { FileSearchCorner } from "lucide-react";

import { e2p, sp, p2e } from "@/utils/replaceNumbers";
import Pagination from "@/components/modules/Pagination";
import type { IOrder, OrderStatus } from "@/models/Order";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface PopulatedUser {
  _id: string;
  name: string;
  email: string;
}

type OrderListItem = Omit<IOrder, "userId"> & {
  _id: string;
  userId: PopulatedUser;
};

interface OrderPageProps {
  orders: OrderListItem[];
  totalPages: number;
  totalOrders?: number;
  currentPage: number;
  currentStatus?: OrderStatus | "";
  currentSearch?: string;
}

interface StatusConfig {
  label: string;
  color: string;
}

type PaymentStatus = IOrder["paymentStatus"];

// ─────────────────────────────────────────────
// Maps
// ─────────────────────────────────────────────

const STATUS_MAP = {
  pending: {
    label: "در انتظار تایید",
    color:
      "bg-yellow-100! text-yellow-700! dark:bg-yellow-900/80! dark:text-yellow-200!",
  },

  confirmed: {
    label: "تایید شده",
    color:
      "bg-blue-100! text-blue-700! dark:bg-blue-900/80! dark:text-blue-200!",
  },

  processing: {
    label: "در حال پردازش",
    color:
      "bg-purple-100! text-purple-700! dark:bg-purple-900/80! dark:text-purple-200!",
  },

  shipped: {
    label: "ارسال شده",
    color: "bg-sky-100! text-sky-700! dark:bg-sky-900/80! dark:text-sky-200!",
  },

  delivered: {
    label: "تحویل داده شده",
    color:
      "bg-green-100! text-green-700! dark:bg-green-900/80! dark:text-green-200!",
  },

  cancelled: {
    label: "لغو شده",
    color: "bg-red-100! text-red-700! dark:bg-red-900/80! dark:text-red-200!",
  },
} satisfies Record<OrderStatus, StatusConfig>;

const PAYMENT_STATUS_MAP = {
  pending: {
    label: "در انتظار پرداخت",
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  },

  verifying: {
    label: "در حال بررسی پرداخت",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },

  paid: {
    label: "پرداخت شده",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  },

  failed: {
    label: "ناموفق",
    color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  },

  refunded: {
    label: "عودت به کیف پول کاربر",
    color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
  },

  needs_review: {
    label: "نیازمند بررسی",
    color:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  },
} satisfies Record<PaymentStatus, StatusConfig>;

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export default function OrdersPage({
  orders,
  totalPages = 1,
  currentPage = 1,
  totalOrders = 0,
  currentStatus = "",
  currentSearch = "",
}: OrderPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchRef = useRef<HTMLInputElement>(null);

  // ─────────────────────────────────────────
  // URL Params
  // ─────────────────────────────────────────

  const updateParam = (key: string, value: string | undefined): void => {
    const params = new URLSearchParams(searchParams.toString());

    if (value?.trim()) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  // ─────────────────────────────────────────
  // Search
  // ─────────────────────────────────────────

  const handleSearch = (): void => {
    const value = searchRef.current?.value ?? "";

    updateParam("search", p2e(value));
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  // ─────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-md dark:border-gray-800 dark:bg-gray-800">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-xl font-bold text-gray-800 dark:text-gray-300">
          <span className="h-8 w-2 rounded-full bg-sky-500" />
          مدیریت سفارشات
        </h2>

        <span className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-2 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-300">
          تعداد کل: {e2p(totalOrders)} سفارش
        </span>
      </div>

      {/* Status Filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateParam("status", "")}
          className={`cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
            currentStatus === ""
              ? "border-sky-700 bg-sky-700 text-white"
              : "border-gray-200 bg-gray-50 text-gray-600 hover:border-sky-600 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400"
          }`}
        >
          همه
        </button>

        {(Object.entries(STATUS_MAP) as [OrderStatus, StatusConfig][]).map(
          ([status, config]) => (
            <button
              key={status}
              type="button"
              onClick={() => updateParam("status", status)}
              className={`cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                currentStatus === status
                  ? "border-sky-700 bg-sky-700 text-white"
                  : "border-gray-200 bg-gray-50 text-gray-600 hover:border-sky-600 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400"
              }`}
            >
              {config.label}
            </button>
          ),
        )}
      </div>

      {/* Search */}
      <div className="mb-6 flex gap-3">
        <input
          ref={searchRef}
          type="text"
          defaultValue={currentSearch}
          placeholder="جستجو با شماره سفارش، نام یا شماره تلفن..."
          onKeyDown={handleSearchKeyDown}
          className="flex-1 rounded-xl border p-3 text-sm outline-none transition-all focus:ring-1 focus:ring-sky-500 dark:bg-gray-700!"
        />

        <button
          type="button"
          onClick={handleSearch}
          className="cursor-pointer rounded-xl bg-sky-700 px-5 py-2 text-sm text-white transition-all hover:bg-sky-600"
        >
          جستجو
        </button>

        {currentSearch && (
          <button
            type="button"
            onClick={() => {
              updateParam("search", "");

              if (searchRef.current) {
                searchRef.current.value = "";
              }
            }}
            className="cursor-pointer rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-500 transition-all hover:border-red-400 hover:text-red-500 dark:border-gray-600"
          >
            پاک کردن
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-md dark:border-gray-700">
        <table className="w-full whitespace-nowrap text-right text-sm text-gray-600 dark:text-gray-300">
          <thead className="border-b border-gray-200 bg-gray-200/70 text-gray-800 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-300">
            <tr className="[&_th]:px-4 [&_th]:py-5 [&_th]:text-center [&_th]:font-semibold">
              <th className="w-12">#</th>
              <th>شماره سفارش</th>
              <th>خریدار</th>
              <th>مبلغ کل</th>
              <th>وضعیت سفارش</th>
              <th>وضعیت پرداخت</th>
              <th>تاریخ ثبت</th>
              <th>عملیات</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {orders.map((order, index) => {
              const rowNumber = index + 1 + (currentPage - 1) * 10;

              const statusConfig = STATUS_MAP[order.status];

              const paymentConfig = PAYMENT_STATUS_MAP[order.paymentStatus];

              return (
                <tr
                  key={order._id}
                  className="transition-colors duration-200 hover:bg-blue-50/40 dark:hover:bg-gray-600/30 [&_td]:px-4 [&_td]:py-4 [&_td]:text-center"
                >
                  {/* Number */}
                  <td>
                    <div className="font-medium text-gray-800 dark:text-gray-300">
                      {e2p(rowNumber)}
                    </div>
                  </td>

                  {/* Order Number */}
                  <td>
                    <span className="font-mono text-sm text-gray-600 dark:text-gray-400">
                      {order.orderNumber}
                    </span>
                  </td>

                  {/* Buyer */}
                  <td>
                    <div className="font-medium text-gray-800 dark:text-gray-300">
                      {order.userId.name}
                    </div>

                    <div className="mt-0.5 text-sm text-gray-400">
                      {e2p(order.shippingAddress.phoneNumber)}
                    </div>
                  </td>

                  {/* Total Price */}
                  <td>
                    <span className="font-bold text-gray-800 dark:text-gray-300">
                      {sp(order.totalPrice)} تومان
                    </span>
                  </td>

                  {/* Order Status */}
                  <td>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${statusConfig.color}`}
                    >
                      {statusConfig.label}
                    </span>
                  </td>

                  {/* Payment Status */}
                  <td>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${paymentConfig.color}`}
                    >
                      {paymentConfig.label}
                    </span>
                  </td>

                  {/* Created At */}
                  <td>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {order.createdAt
                        ? e2p(new Date(order.createdAt).toLocaleString("fa-IR"))
                        : "-"}
                    </div>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="flex items-center justify-center">
                      <Link
                        href={`/panel/orders/${order._id}`}
                        className="flex items-end gap-1.5 rounded-lg p-1.5 text-sky-600 transition-colors hover:bg-sky-100 dark:hover:bg-sky-700/60 dark:hover:text-sky-300"
                        title="مشاهده جزئیات"
                      >
                        جزئیات و ویرایش
                        <FileSearchCorner size={18} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Empty State */}
        {orders.length === 0 && (
          <div className="py-20 text-center italic text-gray-400">
            هیچ سفارشی یافت نشد.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}
