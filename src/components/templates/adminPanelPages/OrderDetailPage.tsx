//@ts-nocheck
"use client";

import { updateOrderStatus } from "@/actions/orderActions";
import { e2p, sp } from "@/utils/replaceNumbers";
import OrderTimeline from "@/components/modules/mainPage/OrderTimeline";
import { useTransition, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import CancelOrderModal from "@/components/modules/modals/CancelOrderModal";
import { mapValueToLabel } from "@/utils/mapValueToLabel";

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

export default function OrderDetailPage({ order }) {
  const [isPending, startTransition] = useTransition();
  const [showCancelModal, setShowCancelModal] = useState(false);

  console.log(order);

  const isCancelled = order.status === "cancelled";

  const handleStatusChange = (status) => {
    if (isCancelled) return;
    startTransition(async () => {
      const result = await updateOrderStatus(order._id, status);
      if (result.success) toast.success(result.message, { duration: 2000 });
      else toast.error(result.message, { duration: 2000 });
    });
  };

  return (
    <div className="flex flex-col gap-6 bg-gray-50 dark:bg-gray-700 min-h-screen">
      {/* Cancel Modal */}
      {showCancelModal && (
        <CancelOrderModal
          orderId={order._id}
          orderNumber={order.orderNumber}
          onClose={() => setShowCancelModal(false)}
          onSuccess={() => setShowCancelModal(false)}
          accessLevel={"ADMIN"}
        />
      )}

      {/* Header */}
      <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-300 flex items-center gap-2">
              <span className="w-2 h-7 bg-sky-500 rounded-full"></span>
              جزئیات سفارش
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-mono">
              {order.orderNumber}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setShowCancelModal(true)}
              disabled={
                isCancelled ||
                (order.status !== "pending" && order.status !== "confirmed")
              }
              className="text-sm px-4 py-3 rounded-2xl transition active:scale-95 font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 enabled:hover:bg-red-600 enabled:hover:text-white dark:enabled:hover:bg-red-700 shadow-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              لغو سفارش
            </button>

            {/* Status select */}
            <div className="relative">
              <select
                defaultValue={order.status}
                disabled={isPending || isCancelled}
                onChange={(e) => handleStatusChange(e.target.value)}
                className={`text-sm! w-35 p-3! rounded-2xl! font-medium border-none! outline-none! cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-700! shadow-md appearance-none ${STATUS_MAP[order.status]?.color}`}
              >
                {Object.entries(STATUS_MAP).map(([key, val]) => (
                  <option key={key} value={key} disabled={key === "cancelled"}>
                    {val.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-700 dark:text-gray-300">
                <ChevronDown size={18} />
              </div>
            </div>

            <Link
              href="/panel/orders"
              className="text-sm px-4 py-3 rounded-2xl cursor-pointer transition active:scale-95 text-sky-600 dark:text-sky-400 dark:bg-gray-700 hover:text-white hover:bg-sky-600 shadow-md dark:shadow-none"
            >
              بازگشت
            </Link>
          </div>
        </div>
      </div>

      {/* Timeline پیگیری سفارش */}
      <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg">
        <h3 className="font-bold text-gray-800 dark:text-gray-300 flex items-center gap-2 mb-5">
          <span className="w-2 h-5 bg-sky-500 rounded-full"></span>
          مراحل پیگیری سفارش
        </h3>
        <OrderTimeline
          status={order.status}
          statusHistory={order.statusHistory}
          createdAt={order.createdAt}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products */}
        <div className="lg:col-span-2 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-gray-800 dark:text-gray-300 flex items-center gap-2">
              <span className="w-2 h-5 bg-sky-500 rounded-full"></span>
              محصولات سفارش
            </h3>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {order.products.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/70 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-sky-50 dark:bg-gray-700 text-sky-600 dark:text-gray-300 rounded-lg flex items-center justify-center font-bold text-sm">
                    {e2p(index + 1)}
                  </div>
                  <div>
                    <Link
                      href={`/panel/products/${item.productId}`}
                      className="font-medium text-sky-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {e2p(item.quantity)} عدد × {sp(item.price)} تومان
                    </p>
                  </div>
                </div>
                <span className="font-bold text-gray-700 dark:text-gray-300">
                  {sp(item.price * item.quantity)} تومان
                </span>
              </div>
            ))}
          </div>

          {/* Financial summary */}
          <div className="p-5 border-t border-gray-100 dark:border-gray-700 space-y-2">
            <Row label="جمع محصولات" value={`${sp(order.subtotal)} تومان`} />
            {order.discountAmount > 0 && (
              <Row
                label={`تخفیف (${order.couponCode})`}
                value={`- ${sp(order.discountAmount)} تومان`}
                color="text-green-600"
              />
            )}
            <Row
              label="هزینه ارسال"
              value={`${sp(order.shippingCost)} تومان`}
            />
            <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-gray-700 font-bold text-gray-800 dark:text-gray-200">
              <span>مبلغ نهایی</span>
              <span className="text-green-600">
                {sp(order.totalPrice)} تومان
              </span>
            </div>
          </div>

          {/* Admin notes (cancel reason) */}
          {order.cancelReason && isCancelled && (
            <div className="mx-5 mb-5 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-xl">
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
        </div>

        {/* Sidebar info */}
        <div className="flex flex-col gap-6">
          <InfoCard title="اطلاعات خریدار">
            <InfoRow label="نام" value={order.userId.name} />
            <InfoRow
              label="تلفن"
              value={e2p(order.shippingAddress.phoneNumber)}
            />
            <InfoRow label="ایمیل" value={order.userId.email} />
          </InfoCard>

          <InfoCard title="آدرس تحویل">
            <InfoRow label="شهر" value={order.shippingAddress.city} />
            <InfoRow label="آدرس" value={order.shippingAddress.fullAddress} />
            <InfoRow label="کد پستی" value={order.shippingAddress.postalCode} />
          </InfoCard>

          <InfoCard title="جزئیات سفارش">
            <InfoRow label="روش پرداخت" value="درگاه پرداخت اینترنتی" />

            {/* ✨ بخش جدید: وضعیت پرداخت ✨ */}
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                وضعیت پرداخت
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  PAYMENT_STATUS_MAP[order.paymentStatus]?.color ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {PAYMENT_STATUS_MAP[order.paymentStatus]?.label || "نامشخص"}
              </span>
            </div>

            <InfoRow
              label="روش ارسال"
              value={
                {
                  standard: "استاندارد",
                  express: "سریع",
                  overnight: "یک روزه",
                }[order.shippingMethod]
              }
            />
            <InfoRow
              label="تاریخ ثبت"
              value={e2p(new Date(order.createdAt).toLocaleString("fa-IR"))}
            />
            {order.notes && <InfoRow label="یادداشت" value={order.notes} />}
          </InfoCard>

        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────
const Row = ({ label, value, color = "text-gray-600 dark:text-gray-400" }) => (
  <div className={`flex justify-between text-sm ${color}`}>
    <span>{label}</span>
    <span>{value}</span>
  </div>
);

const InfoCard = ({ title, children }) => (
  <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden">
    <div className="p-4 border-b border-gray-100 dark:border-gray-700">
      <h3 className="font-bold text-gray-800 dark:text-gray-300 flex items-center gap-2 text-sm">
        <span className="w-2 h-5 bg-sky-500 rounded-full"></span>
        {title}
      </h3>
    </div>
    <div className="p-4 space-y-2">{children}</div>
  </div>
);

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between text-sm">
    <span className="text-gray-500 dark:text-gray-400">{label}</span>
    <span className="text-gray-700 dark:text-gray-300 font-medium text-left max-w-[60%] wrap-break-word">
      {e2p(value)}
    </span>
  </div>
);
