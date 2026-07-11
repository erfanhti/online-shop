// @ts-nocheck
import { e2p } from "@/utils/replaceNumbers";

export const CHART_COLORS = [
  "#0284c7",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

export const PIE_COLORS_STATUS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#0ea5e9",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

export const STOCK_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export const PERIOD_OPTIONS = [
  { key: "daily", label: "روزانه" },
  { key: "weekly", label: "هفتگی" },
  { key: "monthly", label: "ماهانه" },
  { key: "yearly", label: "سالانه" },
  { key: "custom", label: "سفارشی" },
];

export const TOOLTIP_CONTENT_STYLE = {
  direction: "rtl" as const,
  textAlign: "right" as const,
  borderRadius: "12px",
  border: "none",
  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  fontSize: "12px",
};

export const AXIS_TICK_STYLE = {
  fontSize: 12,
  fill: "#94a3b8",
};

export const PERSIAN_DATE_FORMATTER = new Intl.DateTimeFormat(
  "fa-IR-u-ca-persian",
  {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  },
);

export const FORMAT_CHART_LABEL = (label: string) => {
  if (!label) return label;

  // فرمت روزانه/هفتگی/ماهانه: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    return PERSIAN_DATE_FORMATTER.format(new Date(label));
  }

  // فرمت سالانه: YYYY-MM
  if (/^\d{4}-\d{2}$/.test(label)) {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "long",
    }).format(new Date(`${label}-01`));
  }

  // فرمت روزانه با ساعت: HH:00 (یا هر چیز دیگه)
  return e2p(label);
};
