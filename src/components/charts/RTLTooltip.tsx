"use client";

import { sp } from "@/utils/replaceNumbers";
import { FORMAT_CHART_LABEL } from "./chartConstants";

interface TooltipEntry {
  color?: string;
  name?: string;
  value?: string | number | null;
}

interface RTLTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}

export default function RTLTooltip({
  active,
  payload,
  label,
}: RTLTooltipProps) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;

  if (!active || !payload?.length) return null;
  return (
    <div
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 shadow-xl text-right"
      dir="rtl"
    >
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
        {FORMAT_CHART_LABEL(label ?? "")}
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
