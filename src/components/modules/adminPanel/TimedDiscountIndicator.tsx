"use client";

import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import { useDiscountClock } from "@/hooks/useDiscountClock";
import { isDiscountActive } from "@/utils/productPricing";

interface TimedDiscountIndicatorProps {
  discount: number;
  endsAt?: Date | string | null;
}

export default function TimedDiscountIndicator({
  discount,
  endsAt,
}: TimedDiscountIndicatorProps) {
  const now = useDiscountClock(endsAt);
  if (!endsAt || discount <= 0) return null;

  const active = isDiscountActive({ discount, discountEndsAt: endsAt }, now);

  return (
    <div className="mt-1 flex flex-col items-start gap-1">
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
          active
            ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
            : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
        }`}
      >
        {active ? "تخفیف زمان‌دار" : "تخفیف منقضی‌شده"}
      </span>
      {active && <DiscountCountdown endsAt={endsAt} />}
    </div>
  );
}
