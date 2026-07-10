// @ts-nocheck
"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { e2p, sp } from "@/utils/replaceNumbers";
import RTLTooltip from "./RTLTooltip";
import EmptyChart from "./EmptyChart";
import {
  CHART_COLORS,
  PIE_COLORS_STATUS,
  TOOLTIP_CONTENT_STYLE,
  AXIS_TICK_STYLE,
  PERSIAN_DATE_FORMATTER,
  formatChartLabel,
} from "./chartConstants";

interface OrdersChartProps {
  data: {
    timeSeries: Array<{ label: string; سفارشات: number; درآمد: number }>;
    statusDistribution: Array<{ name: string; value: number; key: string }>;
  };
}

export default function OrdersChart({ data }: OrdersChartProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart: orders over time */}
        <div className="lg:col-span-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            روند سفارشات
          </p>
          {data.timeSeries.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart
                data={data.timeSeries}
                margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="label"
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  tickFormatter={(v) => formatChartLabel(v)}
                  // tickFormatter={(v) =>
                  //   PERSIAN_DATE_FORMATTER.format(new Date(v))
                  // }
                />
                <YAxis
                  tick={AXIS_TICK_STYLE}
                  tickMargin={4}
                  textAnchor="start"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => e2p(v)}
                />
                <Tooltip content={<RTLTooltip />} />
                <Area
                  type="monotone"
                  dataKey="سفارشات"
                  stroke="#0284c7"
                  strokeWidth={2}
                  fill="url(#ordersGrad)"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart: order status distribution */}
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            توزیع وضعیت
          </p>
          {data.statusDistribution.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={data.statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  cornerRadius={4}
                  dataKey="value"
                >
                  {data.statusDistribution.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        PIE_COLORS_STATUS[entry.key] ||
                        CHART_COLORS[index % CHART_COLORS.length]
                      }
                      stroke="none"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  formatter={(v) => e2p(v)}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => (
                    <span className="text-xs text-gray-600 dark:text-gray-300 mr-1">
                      {v}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bar chart: revenue over time */}
      {data.timeSeries.length > 0 && (
        <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            روند درآمد (تومان)
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              data={data.timeSeries}
              margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1f5f9"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={AXIS_TICK_STYLE}
                tickLine={false}
                tickFormatter={(v) => formatChartLabel(v)}
                // tickFormatter={(v) =>
                //   PERSIAN_DATE_FORMATTER.format(new Date(v))
                // }
              />
              <YAxis
                tick={AXIS_TICK_STYLE}
                tickMargin={4}
                textAnchor="start"
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => sp(v)}
              />
              <Tooltip content={<RTLTooltip />} />
              <Bar
                dataKey="درآمد"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
