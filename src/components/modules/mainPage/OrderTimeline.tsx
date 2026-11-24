import {
  Check,
  X,
  Clock,
  PackageCheck,
  Truck,
  PackageSearch,
} from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import type { LucideIcon } from "lucide-react";
import type { OrderStatus } from "@/models/Order";

interface IStatusHistory {
  status: OrderStatus;
  changedAt?: Date | string;
}

interface OrderTimelineProps {
  status: OrderStatus;
  statusHistory: IStatusHistory[];
  createdAt: Date | string;
}

type StepStatus = Exclude<OrderStatus, "cancelled">;

interface StatusStep {
  key: StepStatus;
  label: string;
  icon: LucideIcon;
}

const STEPS: StatusStep[] = [
  { key: "pending", label: "در انتظار تایید", icon: Clock },
  { key: "confirmed", label: "تایید شده", icon: Check },
  { key: "processing", label: "در حال پردازش", icon: PackageSearch },
  { key: "shipped", label: "ارسال شده", icon: Truck },
  { key: "delivered", label: "تحویل داده شده", icon: PackageCheck },
];

export default function OrderTimeline({
  status,
  statusHistory,
  createdAt,
}: OrderTimelineProps) {
  const isCancelled = status === "cancelled";
  const cancelledStatus = statusHistory.find((h) => h.status === "cancelled");

  // آخرین مرحله‌ای که قبل از لغو طی شده (اگر لغو شده باشد)
  const lastActiveIndexBeforeCancel = isCancelled
    ? STEPS.findIndex(
        (s) =>
          s.key ===
          (statusHistory?.filter((h) => h.status !== "cancelled").slice(-1)[0]
            ?.status || "pending"),
      )
    : STEPS.length - 1; // مقدار موقت، پایین بازنویسی می‌شود

  const currentIndex = isCancelled
    ? lastActiveIndexBeforeCancel
    : STEPS.findIndex((s) => s.key === status);

  // پیدا کردن تاریخ هر مرحله از statusHistory، در غیر این‌صورت fallback به createdAt برای مرحله اول
  const getDateForStep = (stepKey: string, stepIndex: number) => {
    const found = statusHistory?.find((h) => h.status === stepKey);
    if (found) return found.changedAt;
    if (stepIndex === 0) return createdAt; // فقط برای سفارشات قدیمی بدون تاریخچه
    return null;
  };

  return (
    <div className="w-full min-w-0 pb-2">
      <div
        className="flex w-full items-start sm:items-center"
        dir="rtl"
      >
        {STEPS.map((step, index) => {
          const isDone =
            index < currentIndex || (index === currentIndex && !isCancelled);
          const isCurrent = index === currentIndex && !isCancelled;
          const isPastButCancelled = isCancelled && index <= currentIndex;
          const stepDate = getDateForStep(step.key, index);
          const Icon = step.icon;

          return (
            <div
              key={step.key}
              className="flex min-w-0 flex-1 items-start sm:items-center last:flex-none"
            >
              {/* دایره مرحله */}
              <div className="flex min-w-0 flex-col items-center gap-2 sm:min-w-20">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all sm:h-10 sm:w-10
                    ${
                      isCurrent
                        ? "bg-sky-600 border-sky-600 text-white shadow-lg shadow-sky-200 dark:shadow-none animate-pulse"
                        : isDone || isPastButCancelled
                          ? "bg-green-500 border-green-500 text-white"
                          : "bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-400"
                    }`}
                >
                  <Icon size={16} className="sm:h-[18px] sm:w-[18px]" />
                </div>
                <div className="text-center">
                  <p
                    className={`px-0.5 text-center text-[10px] font-bold leading-tight sm:whitespace-nowrap sm:text-xs ${
                      isCurrent
                        ? "text-sky-600 dark:text-sky-400"
                        : isDone || isPastButCancelled
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-400 dark:text-gray-500"
                    }`}
                  >
                    {step.label}
                  </p>
                  {stepDate && (
                    <p className="mt-0.5 text-[9px] leading-tight text-gray-400 sm:whitespace-nowrap sm:text-xs">
                      {e2p(new Date(stepDate).toLocaleDateString("fa-IR"))}
                    </p>
                  )}
                </div>
              </div>

              {/* خط اتصال بین مراحل */}
              {index < STEPS.length - 1 && (
                <div
                  className={`mx-0.5 mt-4 h-1 min-w-1 flex-1 rounded-full transition-all sm:mx-1 sm:mt-0 ${
                    index < currentIndex || isPastButCancelled
                      ? "bg-green-500"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              )}
            </div>
          );
        })}

        {/* نشانگر لغو در انتها */}
        {isCancelled && (
          <>
            <div className="mx-0.5 mt-4 h-1 w-2 shrink-0 rounded-full bg-red-400 sm:mx-1 sm:mt-0 sm:w-8" />
            <div className="flex min-w-0 shrink-0 flex-col items-center gap-2 sm:min-w-20">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-red-500 bg-red-500 text-white shadow-lg shadow-red-100 dark:shadow-none sm:h-10 sm:w-10">
                <X size={16} className="sm:h-[18px] sm:w-[18px]" />
              </div>
              <div className="text-center">
                <p className="px-0.5 text-center text-[10px] font-bold leading-tight text-red-600 dark:text-red-400 sm:whitespace-nowrap sm:text-xs">
                  لغو شده
                </p>
                {cancelledStatus?.changedAt && (
                  <p className="mt-0.5 text-[9px] leading-tight text-gray-400 sm:whitespace-nowrap sm:text-[10px]">
                    {e2p(
                      new Date(cancelledStatus.changedAt).toLocaleDateString(
                        "fa-IR",
                      ),
                    )}
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
