// @ts-nocheck
"use client";

import {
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
  TOOLTIP_CONTENT_STYLE,
  AXIS_TICK_STYLE,
  PERSIAN_DATE_FORMATTER,
  formatChartLabel
} from "./chartConstants";

interface TopBuyer {
  name: string;
  email: string;
  totalSpent: number;
  orderCount: number;
}

interface UsersChartProps {
  data: {
    timeSeries: Array<{ label: string; کاربران: number }>;
    roleDistribution: Array<{ name: string; value: number }>;
    topBuyers: TopBuyer[];
  };
}

const ROLE_COLORS = ["#8b5cf6", "#0284c7"];

export default function UsersChart({ data }: UsersChartProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart: new users over time */}
        <div className="lg:col-span-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            روند ثبت‌نام کاربران
          </p>
          {data.timeSeries.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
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
                  tickFormatter={(v) => e2p(v)}
                />
                <Tooltip content={<RTLTooltip />} />
                <Bar
                  dataKey="کاربران"
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart: role distribution */}
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            توزیع نقش‌ها
          </p>
          {data.roleDistribution.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={data.roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  cornerRadius={4}
                  dataKey="value"
                >
                  {data.roleDistribution.map((_, index) => (
                    <Cell
                      key={index}
                      fill={ROLE_COLORS[index % ROLE_COLORS.length]}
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

      {/* Top buyers list */}
      {data.topBuyers?.length > 0 && (
        <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            بهترین خریداران دوره
          </p>
          <div className="space-y-2">
            {data.topBuyers.map((buyer, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center justify-center">
                    {e2p(i + 1)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                      {buyer.name || "کاربر ناشناس"}
                    </p>
                    <p className="text-xs text-gray-400">{buyer.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {sp(buyer.totalSpent)} تومان
                  </p>
                  <p className="text-xs text-gray-400">
                    {e2p(buyer.orderCount)} سفارش
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
