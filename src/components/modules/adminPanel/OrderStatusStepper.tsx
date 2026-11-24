"use client";

import { useState, useTransition } from "react";
import {
  Check,
  Clock,
  PackageSearch,
  Truck,
  PackageCheck,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";
import { updateOrderStatus } from "@/actions/orderActions";
import { e2p } from "@/utils/replaceNumbers";
import toast from "react-hot-toast";
import { type OrderStatus } from "@/models/Order";

interface IStatusHistory {
  status: string;
  changedAt?: Date | string;
}

interface OrderStatusStepperProps {
  orderId: string;
  status: string;
  statusHistory: IStatusHistory[];
  createdAt?: Date | string;
}

type StepStatus = Exclude<OrderStatus, "cancelled">;

interface StatusStep {
  key: StepStatus;
  label: string;
  icon: typeof Clock;
}

const STEPS: StatusStep[] = [
  { key: "pending", label: "در انتظار", icon: Clock },
  { key: "confirmed", label: "تایید شده", icon: Check },
  { key: "processing", label: "در حال پردازش", icon: PackageSearch },
  { key: "shipped", label: "ارسال شده", icon: Truck },
  { key: "delivered", label: "تحویل داده شده", icon: PackageCheck },
];

export default function OrderStatusStepper({
  orderId,
  status,
  statusHistory,
  createdAt,
}: OrderStatusStepperProps) {
  const [isPending, startTransition] = useTransition();
  const [pendingStatus, setPendingStatus] = useState<StepStatus | null>(null);

  const isCancelled = status === "cancelled";
  const currentIndex = STEPS.findIndex((s) => s.key === status);

  // پیدا کردن تاریخ هر مرحله از statusHistory، در غیر این‌صورت fallback به createdAt برای مرحله اول
  const getDateForStep = (stepKey: string, stepIndex: number) => {
    const found = statusHistory?.find((h) => h.status === stepKey);
    if (found) return found.changedAt;
    if (stepIndex === 0) return createdAt;
    return null;
  };

  const handleSelect = (stepKey: StepStatus): void => {
    if (isCancelled || isPending || stepKey === status) return;
    setPendingStatus(stepKey);
  };

  const confirmChange = (): void => {
    if (!pendingStatus) return;
    const target = pendingStatus;
    setPendingStatus(null);

    startTransition(async () => {
      const result = await updateOrderStatus(orderId, target);
      if (result.success) toast.success(result.message, { duration: 2000 });
      else toast.error(result.message, { duration: 2500 });
    });
  };

  const pendingStepLabel = STEPS.find((s) => s.key === pendingStatus)?.label;
  const isGoingBackward =
    pendingStatus &&
    STEPS.findIndex((s) => s.key === pendingStatus) < currentIndex;

  return (
    <div className="w-full">
      <div className="flex w-full items-start sm:items-center" dir="rtl">
        {STEPS.map((step, index) => {
          const isDone = index < currentIndex && !isCancelled;
          const isCurrent = index === currentIndex && !isCancelled;
          const Icon = step.icon;
          const stepDate = getDateForStep(step.key, index);

          return (
            <div
              key={step.key}
              className="flex min-w-0 flex-1 items-start sm:items-center last:flex-none"
            >
              <button
                type="button"
                disabled={isCancelled || isPending}
                onClick={() => handleSelect(step.key)}
                className="group flex min-w-0 flex-col items-center gap-1.5 disabled:cursor-not-allowed sm:min-w-20 sm:gap-2"
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all sm:h-10 sm:w-10
                    ${
                      isCurrent
                        ? "bg-sky-600 border-sky-600 text-white shadow-lg shadow-sky-200 dark:shadow-none"
                        : isDone
                          ? "bg-green-500 border-green-500 text-white"
                          : "bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-400"
                    }
                    ${!isCancelled && !isPending ? "cursor-pointer group-hover:scale-110 group-hover:border-sky-400" : ""}
                  `}
                >
                  {isPending && pendingStatus === step.key ? (
                    <Loader2 size={16} className="animate-spin sm:h-4.5 sm:w-4.5" />
                  ) : (
                    <Icon size={16} className="sm:h-4.5 sm:w-4.5" />
                  )}
                </div>
                <p
                  className={`px-0.5 text-center text-[10px] font-bold leading-tight sm:whitespace-nowrap sm:text-xs ${
                    isCurrent
                      ? "text-sky-600 dark:text-sky-400"
                      : isDone
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {step.label}
                </p>
                {stepDate && (
                  <p className="-mt-0.5 text-center text-[9px] leading-tight text-gray-400 dark:text-gray-500 sm:-mt-1 sm:whitespace-nowrap sm:text-[10px]">
                    {e2p(new Date(stepDate).toLocaleDateString("fa-IR"))}
                  </p>
                )}
              </button>

              {index < STEPS.length - 1 && (
                <div
                  className={`mx-0.5 mt-4 h-1 min-w-1 flex-1 rounded-full transition-all sm:mx-1 sm:mt-0 ${
                    index < currentIndex && !isCancelled
                      ? "bg-green-500"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {isCancelled && (
        <p className="text-xs text-red-500 dark:text-red-400 mt-3 flex items-center gap-1">
          <X size={14} />
          این سفارش لغو شده و تغییر وضعیت برای آن ممکن نیست
        </p>
      )}

      {/* مودال تایید */}
      {pendingStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setPendingStatus(null)}
          />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isGoingBackward
                    ? "bg-amber-100 dark:bg-amber-900/30"
                    : "bg-sky-100 dark:bg-sky-900/30"
                }`}
              >
                <AlertTriangle
                  size={20}
                  className={
                    isGoingBackward
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-sky-600 dark:text-sky-400"
                  }
                />
              </div>
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
                تغییر وضعیت سفارش
              </h3>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
              وضعیت سفارش به{" "}
              <span className="font-bold text-gray-800 dark:text-gray-200">
                «{pendingStepLabel}»
              </span>{" "}
              تغییر خواهد کرد.
              {isGoingBackward && (
                <span className="block mt-2 text-amber-600 dark:text-amber-400 text-xs">
                  توجه: این تغییر به عقب است و مراحل بعدی از تاریخچه حذف
                  می‌شوند.
                </span>
              )}
            </p>

            <div className="flex gap-3">
              <button
                onClick={confirmChange}
                className="flex-1 bg-sky-700 hover:bg-sky-600 text-white font-bold py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
              >
                تایید تغییر
              </button>
              <button
                onClick={() => setPendingStatus(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-bold py-2.5 rounded-xl transition active:scale-95 cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
