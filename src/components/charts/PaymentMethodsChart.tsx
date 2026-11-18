"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { e2p } from "@/utils/replaceNumbers";
import EmptyChart from "./EmptyChart";
import {
  CHART_COLORS,
  TOOLTIP_CONTENT_STYLE,
} from "./chartConstants";

export interface PaymentMethodsChartProps {
  data: {
    paymentMethodDistribution: Array<{
      name: string;
      value: number;
      key: "card" | "wallet";
    }>;
    totalOrders: number;
  };
}

export default function PaymentMethodsChart({
  data,
}: PaymentMethodsChartProps) {
  const hasData = data.paymentMethodDistribution.some((item) => item.value > 0);

  if (!hasData) {
    return <EmptyChart />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data.paymentMethodDistribution}
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={4}
            cornerRadius={4}
            dataKey="value"
            nameKey="name"
          >
            {data.paymentMethodDistribution.map((entry, index) => (
              <Cell
                key={entry.key}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            formatter={(value) => [e2p(Number(value)) ?? "۰", "تعداد سفارش"]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span className="text-xs text-gray-600 dark:text-gray-300 mr-1">
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="space-y-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          مجموع سفارش‌های این بازه
        </p>
        <p className="text-3xl font-black text-sky-700 dark:text-sky-300">
          {e2p(data.totalOrders)}
        </p>
        <div className="space-y-2">
          {data.paymentMethodDistribution.map((item) => {
            const percentage =
              data.totalOrders > 0
                ? Math.round((item.value / data.totalOrders) * 100)
                : 0;

            return (
              <div
                key={item.key}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-gray-600 dark:text-gray-300">
                  {item.name}
                </span>
                <span className="font-bold text-gray-800 dark:text-gray-100">
                  {e2p(item.value)} سفارش ({e2p(percentage)}٪)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
