"use client";

import { ArrowLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { e2p, sp } from "@/utils/replaceNumbers";
import { mapValueToLabel } from "@/utils/mapValueToLabel";
import Link from "next/link";
import CancelOrderModal from "@/components/modules/modals/CancelOrderModal";
import OrderStatusStepper from "@/components/modules/adminPanel/OrderStatusStepper";

import type { IOrder } from "@/models/Order";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface PopulatedUser {
  _id: string;
  name: string;
  email: string;
}

type OrderDetail = Omit<IOrder, "userId"> & {
  _id: string;
  userId: PopulatedUser | null;
};

interface OrderDetailPageProps {
  order: OrderDetail;
}

interface StatusConfig {
  label: string;
  color: string;
}

type PaymentStatus = IOrder["paymentStatus"];
type PaymentStatusMap = Record<PaymentStatus, StatusConfig>;

// ─────────────────────────────────────────────
// Maps
// ─────────────────────────────────────────────

const PAYMENT_STATUS_MAP: PaymentStatusMap = {
  pending: {
    label: "در انتظار پرداخت",
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  },

  verifying: {
    label: "در حال تایید شدن",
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
    label: "نیاز به بررسی",
    color:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  },
};

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export default function OrderDetailPage({ order }: OrderDetailPageProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);

  const isCancelled = order.status === "cancelled";

  const canCancel =
    !isCancelled &&
    ["pending", "confirmed", "processing"].includes(order.status);

  return (
    <div className="flex min-h-screen flex-col gap-6 bg-gray-50 dark:bg-gray-700">
      {/* Cancel Modal */}
      {showCancelModal && (
        <CancelOrderModal
          orderId={order._id}
          orderNumber={order.orderNumber}
          onClose={() => setShowCancelModal(false)}
          onSuccess={() => setShowCancelModal(false)}
          accessLevel="ADMIN"
        />
      )}

      {/* Header */}
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 shadow-lg dark:border-gray-800 dark:bg-gray-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-300">
              <span className="h-7 w-2 rounded-full bg-sky-500" />
              جزئیات سفارش
            </h2>

            <p className="mt-1 font-mono text-xs text-gray-500 dark:text-gray-400">
              {order.orderNumber}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              disabled={!canCancel}
              className="cursor-pointer rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 shadow-md transition active:scale-95 enabled:hover:bg-red-600 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-900/20 dark:text-red-400 dark:enabled:hover:bg-red-700"
            >
              لغو سفارش
            </button>

            <Link
              href="/panel/orders"
              className="flex cursor-pointer gap-2 rounded-2xl px-4 py-3 text-sm text-sky-600 shadow-md transition active:scale-95 hover:bg-sky-600 hover:text-white dark:bg-gray-700 dark:text-sky-400 dark:shadow-none"
            >
              بازگشت
              <ArrowLeft size={18} />
            </Link>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 shadow-lg dark:border-gray-800 dark:bg-gray-800">
        <h3 className="mb-5 flex items-center gap-2 font-bold text-gray-800 dark:text-gray-300">
          <span className="h-5 w-2 rounded-full bg-sky-500" />
          تغییر وضعیت سفارش
        </h3>

        <OrderStatusStepper
          orderId={order._id}
          status={order.status}
          statusHistory={order.statusHistory}
          createdAt={order.createdAt}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Products */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-lg lg:col-span-2 dark:border-gray-800 dark:bg-gray-800">
          <div className="border-b border-gray-100 p-5 dark:border-gray-700">
            <h3 className="flex items-center gap-2 font-bold text-gray-800 dark:text-gray-300">
              <span className="h-5 w-2 rounded-full bg-sky-500" />
              محصولات سفارش
            </h3>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {order.products.map((item, index) => (
              <div
                key={item.productId.toString()}
                className="flex items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/70"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sm font-bold text-sky-600 dark:bg-gray-700 dark:text-gray-300">
                    {e2p(index + 1)}
                  </div>

                  <div>
                    <Link
                      href={`/panel/products/${item.productId.toString()}`}
                      className="font-medium text-sky-600"
                    >
                      {item.name}
                    </Link>

                    <p className="mt-0.5 text-xs text-gray-400">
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

          {/* Financial Summary */}
          <div className="space-y-2 border-t border-gray-100 p-5 dark:border-gray-700">
            <Row label="جمع محصولات" value={`${sp(order.subtotal)} تومان`} />

            {order.discountAmount > 0 && (
              <Row
                label={`تخفیف (${order.couponCode ?? "-"})`}
                value={`- ${sp(order.discountAmount)} تومان`}
                color="text-green-600"
              />
            )}

            <Row
              label="هزینه ارسال"
              value={`${sp(order.shippingCost)} تومان`}
            />

            <div className="flex justify-between border-t border-gray-100 pt-2 font-bold text-gray-800 dark:border-gray-700 dark:text-gray-200">
              <span>مبلغ نهایی</span>

              <span className="text-green-600">
                {sp(order.totalPrice)} تومان
              </span>
            </div>
          </div>

          {/* Cancel Information */}
          {order.cancelReason && isCancelled && (
            <div className="mx-5 mb-5 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800/40 dark:bg-red-900/20">
              <InfoRow
                label="دلیل لغو"
                value={mapValueToLabel(order.cancelReason)}
              />

              <InfoRow label="توضیحات" value={order.cancelDescription} />

              <InfoRow label="لغو کننده" value={order.whoCancelled} />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Buyer */}
          <InfoCard title="اطلاعات خریدار">
            <InfoRow label="نام" value={order.userId?.name || "کاربر حذف‌شده"} />

            <InfoRow label="تلفن" value={order.shippingAddress.phoneNumber} />

            <InfoRow label="ایمیل" value={order.userId?.email || "-"} />
          </InfoCard>

          {/* Address */}
          <InfoCard title="آدرس تحویل">
            <InfoRow label="شهر" value={order.shippingAddress.city} />

            <InfoRow label="آدرس" value={order.shippingAddress.fullAddress} />

            <InfoRow label="کد پستی" value={order.shippingAddress.postalCode} />
          </InfoCard>

          {/* Order Details */}
          <InfoCard title="جزئیات سفارش">
            <InfoRow
              label="روش پرداخت"
              value={
                order.paymentMethod === "wallet"
                  ? "کیف پول"
                  : "درگاه پرداخت اینترنتی"
              }
            />

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                وضعیت پرداخت
              </span>

              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                  PAYMENT_STATUS_MAP[order.paymentStatus].color
                }`}
              >
                {PAYMENT_STATUS_MAP[order.paymentStatus].label}
              </span>
            </div>

            <InfoRow label="روش ارسال" value={order.shippingMethod} />

            <InfoRow
              label="تاریخ ثبت"
              value={
                order.createdAt
                  ? new Date(order.createdAt).toLocaleString("fa-IR")
                  : "-"
              }
            />

            {order.notes && <InfoRow label="یادداشت" value={order.notes} />}
          </InfoCard>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Sub Components
// ─────────────────────────────────────────────

interface RowProps {
  label: string;
  value: string;
  color?: string;
}

function Row({
  label,
  value,
  color = "text-gray-600 dark:text-gray-400",
}: RowProps) {
  return (
    <div className={`flex justify-between text-sm ${color}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

interface InfoCardProps {
  title: string;
  children: ReactNode;
}

function InfoCard({ title, children }: InfoCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-lg dark:border-gray-800 dark:bg-gray-800">
      <div className="border-b border-gray-100 p-4 dark:border-gray-700">
        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-300">
          <span className="h-5 w-2 rounded-full bg-sky-500" />
          {title}
        </h3>
      </div>

      <div className="space-y-2 p-4">{children}</div>
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string | number | null | undefined;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>

      <span className="max-w-[60%] wrap-break-word text-left font-medium text-gray-700 dark:text-gray-300">
        {e2p(String(value ?? "-"))}
      </span>
    </div>
  );
}

