"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";

interface DiscountCountdownProps {
  endsAt: string | Date;
  className?: string;
}

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  return days > 0
    ? `${e2p(days)} روز ${e2p(pad(hours))}:${e2p(pad(minutes))}:${e2p(pad(seconds))}`
    : `${e2p(pad(hours))}:${e2p(pad(minutes))}:${e2p(pad(seconds))}`;
}

export default function DiscountCountdown({
  endsAt,
  className = "",
}: DiscountCountdownProps) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const endTimestamp = new Date(endsAt).getTime();

  useEffect(() => {
    const update = () => setRemaining(Math.max(0, endTimestamp - Date.now()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [endTimestamp]);

  if (remaining === null || remaining <= 0 || !Number.isFinite(endTimestamp)) {
    return null;
  }

  return (
    <div
      className={`min-w-32 max-w-36 inline-flex items-center justify-center gap-1.5 bg-teal-600 px-3 py-1.5 text-xs font-bold text-white rounded-full shadow-lg transition-transform duration-500 ${className}`}
      dir="rtl"
      aria-label={`زمان باقی‌مانده تخفیف: ${formatRemaining(remaining)}`}
    >
      <Clock3
        className="h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
        strokeWidth={3}
      />
      <span>{formatRemaining(remaining)}</span>
    </div>
  );
}
