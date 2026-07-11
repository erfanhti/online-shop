// @ts-nocheck
"use client";

import { e2p, sp } from "@/utils/replaceNumbers";
import {
  PERSIAN_DATE_FORMATTER,
  CHART_COLORS,
  FORMAT_CHART_LABEL,
} from "./chartConstants";

export default function RTLTooltip({ active, payload, label }) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;

  if (!active || !payload?.length) return null;
  return (
    <div
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 shadow-xl text-right"
      dir="rtl"
    >
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
        {FORMAT_CHART_LABEL(label)}
        {/* {regex.test(label)
          ? PERSIAN_DATE_FORMATTER.format(new Date(label))
          : label} */}
      </p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-bold" style={{ color: entry.color }}>
          {entry.name}: {sp(entry.value)}
        </p>
      ))}
    </div>
  );
}
