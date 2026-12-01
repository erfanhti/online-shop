import { CreditCard } from "lucide-react";

const PAYMENT_STATUS_MAP = {
  pending: {
    label: "در انتظار پرداخت",
    color:
      "bg-yellow-100 text-center text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  },
  verifying: {
    label: "در حال بررسی پرداخت",
    color:
      "bg-blue-100 text-center text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  },
  paid: {
    label: "پرداخت موفق",
    color:
      "bg-green-100 text-center text-green-700 dark:bg-green-900/40 dark:text-green-400",
  },
  failed: {
    label: "پرداخت ناموفق",
    color:
      "bg-red-100 text-center text-red-700 dark:bg-red-900/40 dark:text-red-400",
  },
  refunded: {
    label: "وجه بازگردانده شد",
    color:
      "bg-purple-100 text-center text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  },
  needs_review: {
    label: "نیازمند بررسی",
    color:
      "bg-orange-100 text-center text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
  },
};

type PaymentStatus = keyof typeof PAYMENT_STATUS_MAP;

interface PaymentStatusBadgeProps {
  status?: PaymentStatus;
  paymentMethod?: "card" | "wallet";
  compact?: boolean;
}

export default function PaymentStatusBadge({
  status = "pending",
  paymentMethod,
  compact = false,
}: PaymentStatusBadgeProps) {
  const paymentStatus =
    PAYMENT_STATUS_MAP[status] ?? PAYMENT_STATUS_MAP.pending;

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 ${compact ? "px-3 py-2" : "p-4"}`}
    >
      <div className="flex items-center gap-2 text-sm font-bold text-gray-600 dark:text-gray-400">
        <CreditCard className="w-4 h-4 text-sky-600 dark:text-sky-400" />
        <span>وضعیت پرداخت</span>
        {!compact && paymentMethod && (
          <span className="text-xs font-normal text-gray-400">
            ({paymentMethod === "wallet" ? "کیف پول" : "درگاه بانکی"})
          </span>
        )}
      </div>
      <span
        className={`text-xs px-3 py-1.5 rounded-full font-medium ${paymentStatus.color}`}
      >
        {paymentStatus.label}
      </span>
    </div>
  );
}
