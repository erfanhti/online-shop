// @ts-nocheck
"use client";

import { TrendingUp } from "lucide-react";

interface EmptyChartProps {
  message?: string;
}

export default function EmptyChart({
  message = "داده‌ای برای نمایش وجود ندارد",
}: EmptyChartProps) {
  return (
    <div className="h-64 flex flex-col items-center justify-center gap-2 text-gray-400">
      <TrendingUp size={32} className="opacity-30" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
