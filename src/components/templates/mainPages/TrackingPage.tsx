"use client";

import { useActionState } from "react";
import { Search, PackageSearch } from "lucide-react";
import { e2p, sp } from "@/utils/replaceNumbers";
import OrderTimeline from "@/components/modules/mainPage/OrderTimeline";
import Link from "next/link";
import PaymentStatusBadge from "@/components/modules/mainPage/PaymentStatusBadge";
import {
  trackOrder,
  type TrackOrderSuccess,
  type TrackOrderResult,
} from "@/actions/orderActions";

const initialState: TrackOrderResult = {
  success: false,
  message: "",
};

export default function TrackingPage() {
  const [state, formAction, isPending] = useActionState<
    TrackOrderResult,
    FormData
  >(trackOrder, initialState);

  return (
    <div className="min-h-[calc(100vh-180px)] bg-gray-50 px-4 py-10 dark:bg-gray-700 sm:py-16">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* عنوان صفحه */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
              <PackageSearch className="mt-1 shrink-0 text-sky-600" size={32} strokeWidth={1.8} />
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold dark:text-gray-200 mb-2">
            پیگیری سفارش
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            شماره سفارش خود را وارد کنید تا از آخرین وضعیت آن مطلع شوید
          </p>
        </div>

        {/* فرم جستجو */}
        <form
          action={formAction}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <Search size={20} />
            </div>
            <input
              type="text"
              name="orderNumber"
              placeholder="مثلاً: ORD-1234567890-ABCDEFG"
              defaultValue={state.success ? state.order.orderNumber : ""}
              className="w-full pr-11! py-3 rounded-xl outline-none focus:ring-1 focus:ring-sky-500 transition-all text-sm dark:bg-gray-700! dark:text-gray-200!"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="bg-sky-700 hover:bg-sky-600 disabled:bg-gray-500 text-white font-bold px-6 py-3 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {isPending ? (
              <>
                <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></span>
                در حال جستجو
              </>
            ) : (
              "پیگیری سفارش"
            )}
          </button>
        </form>

        {/* پیام خطا */}
        {state.success === false && state.message && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-xl p-4 text-center">
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">
              {state.message}
            </p>
          </div>
        )}

        {/* نتیجه */}
        {state.success === true && state?.order && (
          <OrderResult order={state.order} />
        )}
      </div>
    </div>
  );
}

const STATUS_MAP = {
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

function OrderResult({ order }: { order: TrackOrderSuccess["order"] }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
      {/* هدر نتیجه */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="font-mono text-xs text-gray-400 mb-1">
            {order.orderNumber}
          </p>
          <p className="text-xs text-gray-400">
            تاریخ ثبت:{" "}
            {e2p(new Date(order.createdAt).toLocaleDateString("fa-IR"))}
          </p>
        </div>
        <span
          className={`text-xs px-3 py-1.5 rounded-full font-medium ${STATUS_MAP[order.status]?.color}`}
        >
          {STATUS_MAP[order.status]?.label}
        </span>
      </div>

      {/* Timeline */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-700">
        <h4 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-4">
          مراحل پیگیری سفارش
        </h4>
        <OrderTimeline
          status={order.status}
          statusHistory={order.statusHistory}
          createdAt={order.createdAt}
        />
        <div className="mt-5">
          <PaymentStatusBadge
            status={order.paymentStatus}
            paymentMethod={order.paymentMethod}
          />
        </div>
      </div>

      {/* محصولات */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-700">
        <h4 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-3">
          محصولات سفارش
        </h4>
        <div className="space-y-2">
          {order.products?.map((product, i) => (
            <div
              key={i}
              className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
            >
              <div>
                <Link
                  href={`/product/${product.productId}`}
                  className="text-sm font-medium text-sky-600"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-gray-400">
                  {e2p(product.quantity)} عدد × {sp(product.price)} تومان
                </p>
              </div>
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                {sp(product.price * product.quantity)} تومان
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* خلاصه مالی */}
      <div className="p-5 space-y-2">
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
      </div>
    </div>
  );
}
