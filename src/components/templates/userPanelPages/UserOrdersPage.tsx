"use client";

import React, { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { sp, e2p } from "@/utils/replaceNumbers";
import OrderTimeline from "@/components/modules/mainPage/OrderTimeline";
import Link from "next/link";
import CancelOrderModal from "@/components/modules/modals/CancelOrderModal";
import { mapValueToLabel } from "@/utils/mapValueToLabel";
import { retryOrderPayment } from "@/actions/orderActions";
import Pagination from "@/components/modules/Pagination";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import PaymentStatusBadge from "@/components/modules/mainPage/PaymentStatusBadge";
import {
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Package,
  MapPin,
  Calendar,
  Copy,
  PackageCheck,
} from "lucide-react";
import type { IOrder } from "@/models/Order";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface UserOrdersPageProps {
  orders: IOrder[];
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  activeFilter: "" | OrderStatus;
}

const STATUS_MAP: Record<
  OrderStatus,
  {
    label: string;
    color: string;
  }
> = {
  pending: {
    label: "در انتظار تایید",
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  },
  confirmed: {
    label: "تایید شده",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  },
  processing: {
    label: "در حال پردازش",
    color:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  },
  shipped: {
    label: "ارسال شده",
    color: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400",
  },
  delivered: {
    label: "تحویل داده شده",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  },
  cancelled: {
    label: "لغو شده",
    color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  },
};

const FILTER_OPTIONS: {
  value: "" | OrderStatus;
  label: string;
}[] = [
  { value: "", label: "همه سفارشات" },
  { value: "pending", label: "در انتظار تایید" },
  { value: "processing", label: "در حال پردازش" },
  { value: "shipped", label: "ارسال شده" },
  { value: "delivered", label: "تحویل داده شده" },
  { value: "cancelled", label: "لغو شده" },
];

export default function UserOrdersPage({
  orders,
  currentPage,
  totalPages,
  totalOrders,
  activeFilter,
}: UserOrdersPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<"" | OrderStatus>(activeFilter);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    setFilter(activeFilter);
  }, [activeFilter]);

  const changeFilter = (value: "" | OrderStatus) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) params.set("status", value);
    else params.delete("status");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const toggleExpand = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const handleCopyOrderNumber = async (orderNumber: string) => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      toast.success("شماره سفارش کپی شد");
    } catch {
      toast.error("کپی شماره سفارش انجام نشد");
    }
  };

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6 max-md:p-4">
        <div className="flex items-start justify-between">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 flex items-center gap-3 mb-4">
            <span className="w-1.5 h-7 bg-sky-500 rounded-full"></span>
            سفارشات من
          </h2>
          <span className="text-sm font-normal text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-xl">
            کل سفارشات : {e2p(totalOrders)}
          </span>
        </div>
        {/* فیلتر */}
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => changeFilter(opt.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition border cursor-pointer ${
                filter === opt.value
                  ? "bg-sky-700 text-white border-sky-700"
                  : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-sky-500"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* لیست سفارشات */}
      {orders.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-16 text-center">
          <Package className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <p className="text-gray-400 mb-4">سفارشی در این دسته‌بندی یافت نشد</p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 bg-sky-700 hover:bg-sky-600 text-white rounded-xl text-sm transition"
          >
            خرید کنید
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden"
            >
              {/* هدر سفارش */}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={expandedId === order._id}
                aria-label={`${expandedId === order._id ? "بستن" : "نمایش"} جزئیات سفارش ${order.orderNumber}`}
                onClick={() => toggleExpand(order._id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleExpand(order._id);
                  }
                }}
                className="w-full flex items-center justify-between gap-2 p-2 sm:p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition cursor-pointer"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4 text-right">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-sky-50 dark:bg-sky-900/30 flex items-center justify-center">
                    <PackageCheck className="w-5 h-5 text-sky-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-1 sm:gap-2 mb-1">
                      <p className="min-w-0 break-all font-mono text-[11px] sm:text-xs text-gray-400">
                        {order.orderNumber}
                      </p>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          void handleCopyOrderNumber(order.orderNumber);
                        }}
                        onKeyDown={(event) => event.stopPropagation()}
                        aria-label="کپی شماره سفارش"
                        title="کپی شماره سفارش"
                        className="p-1 rounded-md text-gray-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-gray-700 transition cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="font-bold text-gray-800 dark:text-gray-200">
                      {sp(order.totalPrice)} تومان
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1 sm:gap-3">
                  <span
                    className={`text-xs px-3 py-1.5 rounded-full font-medium hidden sm:inline ${STATUS_MAP[order.status]?.color}`}
                  >
                    {STATUS_MAP[order.status]?.label}
                  </span>
                  <div className="text-left whitespace-nowrap">
                    <p className="text-[10px] sm:text-xs text-gray-400">
                      {order.createdAt &&
                        e2p(
                          new Date(order.createdAt).toLocaleDateString("fa-IR"),
                        )}
                    </p>
                    <p className="text-xs text-gray-400">
                      {e2p(order.products?.length || 0)} محصول
                    </p>
                  </div>
                  {expandedId === order._id ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>

              {/* وضعیت موبایل */}
              <div className="px-5 py-3 flex justify-end">
                <RetryPaymentButton order={order} />
              </div>

              <div className="sm:hidden px-5 pb-3">
                <span
                  className={`text-xs px-3 py-1.5 rounded-full font-medium ${STATUS_MAP[order.status]?.color}`}
                >
                  {STATUS_MAP[order.status]?.label}
                </span>
              </div>

              {/* جزئیات بازشونده */}
              {expandedId === order._id && (
                <div className="border-t border-gray-100 dark:border-gray-700 p-3 space-y-5 bg-gray-50/50 dark:bg-gray-700/30">
                  {/* محصولات */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-3 flex items-center gap-2">
                      <Package className="w-4 h-4" /> محصولات سفارش
                    </h4>
                    <div className="space-y-2">
                      {order.products?.map((product, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
                        >
                          <div>
                            <Link
                              href={`/product/${product?.productId}`}
                              className="text-sm font-medium text-sky-600"
                            >
                              {product.name}
                            </Link>
                            <p className="text-xs text-gray-400">
                              {e2p(product.quantity)} عدد × {sp(product.price)}{" "}
                              تومان
                            </p>
                          </div>
                          <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                            {sp(product.price * product.quantity)} تومان
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Timeline پیگیری سفارش */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-3 flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4" /> مراحل پیگیری سفارش
                    </h4>
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-4">
                      <OrderTimeline
                        status={order.status}
                        statusHistory={order.statusHistory}
                        createdAt={order.createdAt ? order.createdAt : ""}
                      />
                    </div>
                  </div>

                  <PaymentStatusBadge
                    status={order.paymentStatus}
                    paymentMethod={order.paymentMethod}
                  />

                  {order.cancelReason && order.status === "cancelled" && (
                    <div className=" p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-xl">
                      <div className="flex items-baseline gap-1.5">
                        <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-1">
                          دلیل لغو :
                        </p>
                        <p className="text-sm text-red-700 dark:text-red-300">
                          {mapValueToLabel(order.cancelReason)}
                        </p>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-1">
                          توضیحات :
                        </p>
                        <p className="text-sm text-red-700 dark:text-red-300">
                          {order.cancelDescription}
                        </p>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-1">
                          لغو کننده :
                        </p>
                        <p className="text-sm text-red-700 dark:text-red-300">
                          {mapValueToLabel(order.whoCancelled)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* آدرس */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> آدرس تحویل
                    </h4>
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-sm text-gray-600 dark:text-gray-400">
                      <p>
                        {order.shippingAddress?.title} —{" "}
                        {e2p(order.shippingAddress?.phoneNumber)}
                      </p>
                      <p className="mt-1">
                        {order.shippingAddress?.city}،{" "}
                        {order.shippingAddress?.fullAddress}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        کد پستی: {e2p(order.shippingAddress?.postalCode)}
                      </p>
                    </div>
                  </div>

                  {/* خلاصه مالی */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>جمع محصولات</span>
                      <span>{sp(order.subtotal)} تومان</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>هزینه ارسال</span>
                      <span>{sp(order.shippingCost)} تومان</span>
                    </div>
                    {order.discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>تخفیف</span>
                        <span>- {sp(order.discountAmount)} تومان</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-gray-800 dark:text-gray-200 border-t border-gray-100 dark:border-gray-700 pt-2 mt-2">
                      <span>جمع کل</span>
                      <span>{sp(order.totalPrice)} تومان</span>
                    </div>
                    {order.paymentStatus === "failed" && (
                      <div className="flex justify-between items-center font-bold text-gray-800 dark:text-gray-200 border-t border-gray-100 dark:border-gray-700 pt-4 mt-2">
                        <span>پرداخت ناموفق</span>
                        <RetryPaymentButton order={order} />
                      </div>
                    )}
                    {order.status !== "cancelled" &&
                      order.status === "pending" && (
                        <div className="flex justify-between items-center font-bold text-gray-800 dark:text-gray-200 border-t border-gray-100 dark:border-gray-700 pt-4 mt-2">
                          <span>عملیات</span>
                          <div className="flex items-center gap-2">
                            <RetryPaymentButton order={order} />
                            <button
                              onClick={() => setShowCancelModal(true)}
                              className="text-sm px-4 py-3 rounded-2xl cursor-pointer transition active:scale-95 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-600 hover:text-white dark:hover:bg-red-700 shadow-md dark:shadow-none font-medium"
                            >
                              لغو سفارش
                            </button>
                          </div>
                        </div>
                      )}
                  </div>

                  {/* شماره پیگیری */}
                  {order.trackingNumber && (
                    <div className="flex items-center gap-2 text-sm bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-400 p-3 rounded-xl">
                      <Calendar className="w-4 h-4" />
                      شماره پیگیری:{" "}
                      <span className="font-mono font-bold">
                        {order.trackingNumber}
                      </span>
                    </div>
                  )}

                  {/* Cancel Modal */}
                  {showCancelModal && (
                    <CancelOrderModal
                      orderId={order._id}
                      orderNumber={order.orderNumber}
                      onClose={() => setShowCancelModal(false)}
                      onSuccess={() => setShowCancelModal(false)}
                      accessLevel={"USER"}
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}

interface RetryPaymentButtonProps {
  order: IOrder;
}

function RetryPaymentButton({ order }: RetryPaymentButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [expired, setExpired] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  const expiresAt = order.paymentExpiresAt
    ? new Date(order.paymentExpiresAt).getTime()
    : 0;

  useEffect(() => {
    const updateRemaining = () => {
      const remaining = Math.max(0, expiresAt - Date.now());
      setRemainingMs(remaining);
      setExpired(remaining === 0);
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const isFailedOrder =
    order.paymentMethod === "card" &&
    order.paymentStatus === "failed" &&
    order.status === "cancelled";
  const isPendingOrder =
    order.paymentMethod === "card" &&
    order.paymentStatus === "pending" &&
    order.status === "pending" &&
    Boolean(order.paymentExpiresAt);
  const isRetryableOrder = isFailedOrder || isPendingOrder;

  if (!isRetryableOrder) return null;

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const handleRetry = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    startTransition(async () => {
      const result = await retryOrderPayment(order._id);

      if (result.success === true && result.paymentUrl) {
        window.location.assign(result.paymentUrl);
        return;
      }

      if (result.success === false && result.message) {
        toast.error(result.message, { duration: 3500 });
      }
    });
  };

  return (
    <div className="flex flex-col items-start gap-2">
      {(isPendingOrder || isFailedOrder) && (
        <p
          className={`text-xs ${expired ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}
          aria-live="polite"
        >
          {expired
            ? "مهلت پرداخت این سفارش به پایان رسیده است."
            : `زمان باقی‌مانده برای پرداخت: ${e2p(`${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`)}`}
        </p>
      )}
      <button
        type="button"
        onClick={handleRetry}
        disabled={isPending || ((isPendingOrder || isFailedOrder) && expired)}
        className="text-sm px-4 py-3 rounded-2xl cursor-pointer transition active:scale-95 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-600 hover:text-white dark:hover:bg-amber-700 shadow-md dark:shadow-none font-medium"
      >
        {isPending ? "در حال اتصال..." : "پرداخت مجدد"}
      </button>
    </div>
  );
}
