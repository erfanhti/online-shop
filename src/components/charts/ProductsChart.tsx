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
  CHART_COLORS,
  STOCK_COLORS,
  TOOLTIP_CONTENT_STYLE,
  AXIS_TICK_STYLE,
} from "./chartConstants";

export interface ProductsChartProps {
  data: {
    categoryStats: Array<{ name: string; value: number }>;
    topSellingProducts: Array<{
      name: string;
      totalSold: number;
      totalRevenue: number;
    }>;
    stockDistribution: Array<{ name: string; value: number }>;
    activeVsInactive: Array<{ name: string; value: number }>;
  };
}

export default function ProductsChart({ data }: ProductsChartProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Horizontal bar chart: products per category */}
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            توزیع محصولات در دسته‌بندی‌ها
          </p>
          {data.categoryStats.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={data.categoryStats}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 8, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  tickFormatter={(v) => e2p(v) ?? ""}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={AXIS_TICK_STYLE}
                  tickMargin={4}
                  textAnchor="start"
                  tickLine={false}
                  width={100}
                  
                  interval={0}
                />
                <Tooltip content={<RTLTooltip />} />

                <Bar
                  dataKey="value"
                  name="محصولات"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={20}
                  fill="#0084d1"
                >
                  {data.categoryStats.map((entry, index) => (
                    <Cell
                      key={entry.name || `category-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart: stock status */}
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            وضعیت موجودی انبار
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={data.stockDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                cornerRadius={4}
                dataKey="value"
              >
                  {data.stockDistribution.map((entry, index) => (
                  <Cell
                      key={entry.name || `stock-${index}`}
                    fill={STOCK_COLORS[index % STOCK_COLORS.length]}
                    stroke="none"
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                formatter={(v) => e2p(v) + " محصول"}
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
        </div>
      </div>

      {/* Top selling products list */}
      {data.topSellingProducts?.length > 0 && (
        <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">
            پرفروش‌ترین محصولات دوره
          </p>
          <div className="space-y-2">
            {data.topSellingProducts.map((p, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center">
                    {e2p(i + 1)}
                  </span>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200 max-w-48 truncate">
                    {p.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-sky-600 dark:text-sky-400">
                    {sp(p.totalRevenue)} تومان
                  </p>
                  <p className="text-xs text-gray-400">
                    {e2p(p.totalSold)} فروخته شده
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active vs Inactive product counters */}
      {data.activeVsInactive?.length > 0 && (
        <div className="pt-6 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-4">
          {data.activeVsInactive.map((item, i) => {
            const isActive = item.name === "فعال";
            return (
              <div
                key={i}
                className={`p-4 rounded-xl border ${
                  isActive
                    ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/40"
                    : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/40"
                }`}
              >
                <p
                  className={`text-xs font-medium mb-1 ${
                    isActive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-500 dark:text-red-400"
                  }`}
                >
                  محصولات {item.name}
                </p>
                <p
                  className={`text-2xl font-black ${
                    isActive
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-red-700 dark:text-red-300"
                  }`}
                >
                  {e2p(item.value)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
