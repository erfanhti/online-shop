//@ts-nocheck
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition, useRef } from "react";
import { updateOrderStatus } from "@/actions/orderActions";
import { e2p, sp } from "@/utils/replaceNumbers";
import toast from "react-hot-toast";
import Pagination from "@/components/modules/Pagination";
import Link from "next/link";
import { ChevronDown, FileSearchCorner } from "lucide-react";

const STATUS_MAP = {
  pending: {
    label: "در انتظار",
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
};

const PAYMENT_STATUS_MAP = {
  pending: {
    label: "در انتظار پرداخت",
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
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
};

export default function OrdersPage({
  orders,
  totalPages,
  total,
  currentPage,
  currentStatus,
  currentSearch,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef(null);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleStatusChange = (id, status) => {
    startTransition(async () => {
      const result = await updateOrderStatus(id, status);
      if (result.success) toast.success(result.message, { duration: 2000 });
      else toast.error("خطا در بروزرسانی وضعیت", { duration: 2000 });
    });
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800">
      {/* هدر */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-300 flex items-center gap-3">
          <span className="w-2 h-8 bg-sky-500 rounded-full"></span>
          مدیریت سفارشات
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 px-4 py-2 rounded-lg border border-gray-100 dark:border-gray-700">
          تعداد کل: {e2p(total)} سفارش
        </span>
      </div>

      {/* فیلتر وضعیت */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { key: "", label: "همه" },
          ...Object.entries(STATUS_MAP).map(([key, val]) => ({
            key,
            label: val.label,
          })),
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => updateParam("status", key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer border ${
              currentStatus === key
                ? "bg-sky-700 text-white border-sky-700"
                : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-sky-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* سرچ */}
      <div className="flex gap-3 mb-6">
        <input
          ref={searchRef}
          type="text"
          defaultValue={currentSearch}
          placeholder="جستجو با شماره سفارش، نام یا شماره تلفن..."
          onKeyDown={(e) =>
            e.key === "Enter" && updateParam("search", e.target.value)
          }
          className="flex-1 p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all border text-sm dark:bg-gray-700!"
        />
        <button
          onClick={() => updateParam("search", searchRef.current?.value)}
          className="px-5 py-2 bg-sky-700 hover:bg-sky-600 text-white rounded-xl text-sm transition-all cursor-pointer"
        >
          جستجو
        </button>
        {currentSearch && (
          <button
            onClick={() => {
              updateParam("search", "");
              if (searchRef.current) searchRef.current.value = "";
            }}
            className="px-4 py-2 border border-gray-200 dark:border-gray-600 text-gray-500 rounded-xl text-sm hover:border-red-400 hover:text-red-500 transition-all cursor-pointer"
          >
            پاک کردن
          </button>
        )}
      </div>

      {/* جدول */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 shadow-md">
        <table className="w-full text-sm text-right text-gray-600 dark:text-gray-300">
          <thead className="bg-gray-200/70 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
            <tr className="[&_th]:px-4 [&_th]:py-5 [&_th]:font-semibold [&_th]:text-center text-sm">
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
            {orders.map((order, index) => (
              <tr
                key={order._id}
                className="hover:bg-blue-50/40 dark:hover:bg-gray-600/30 transition-colors duration-200 [&_td]:px-4 [&_td]:py-4 [&_td]:text-center whitespace-nowrap"
              >
                <td>
                  <div className="font-medium text-gray-800 dark:text-gray-300">
                    {e2p(index + 1 + (currentPage - 1) * 10)}
                  </div>
                </td>
                <td>
                  <span className="font-mono text-sm text-gray-600 dark:text-gray-400">
                    {order.orderNumber}
                  </span>
                </td>
                <td>
                  <div className="font-medium text-gray-800 dark:text-gray-300">
                    {order.userId.name}
                  </div>
                  <div className="text-sm text-gray-400 mt-0.5">
                    {e2p(order.shippingAddress.phoneNumber)}
                  </div>
                </td>
                <td>
                  <span className="font-bold text-gray-800 dark:text-gray-300">
                    {sp(order.totalPrice)} تومان
                  </span>
                </td>
                <td className="flex justify-center">
                  <div className="relative">
                    <select
                      defaultValue={order.status}
                      disabled={isPending || order.status === "cancelled"}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className={`text-sm! w-35 p-3! rounded-2xl! font-medium border-none! outline-none! cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-700! shadow-md appearance-none ${STATUS_MAP[order.status]?.color}`}
                    >
                      {Object.entries(STATUS_MAP).map(([key, val]) => (
                        <option
                          key={key}
                          value={key}
                          disabled={key === "cancelled"}
                        >
                          {val.label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-700 dark:text-gray-300">
                      <ChevronDown size={18} />
                    </div>
                  </div>
                </td>
                <td>
                  <div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        PAYMENT_STATUS_MAP[order.paymentStatus]?.color ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {PAYMENT_STATUS_MAP[order.paymentStatus]?.label ||
                        "نامشخص"}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="text-gray-600 text-sm dark:text-gray-400">
                    {e2p(new Date(order.createdAt).toLocaleString("fa-IR"))}
                  </div>
                </td>
                <td>
                  <div className="flex items-center justify-center">
                    <Link
                      href={`/panel/orders/${order._id}`}
                      className="p-1.5 text-emerald-600 flex items-end gap-1.5 dark:hover:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-700/60 rounded-lg transition-colors"
                      title="مشاهده جزئیات"
                    >
                      جزئیات
                      <FileSearchCorner />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="py-20 text-center text-gray-400 italic">
            هیچ سفارشی یافت نشد.
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}
