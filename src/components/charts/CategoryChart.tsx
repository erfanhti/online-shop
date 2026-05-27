//@ts-nocheck
"use client";

import { e2p } from "@/utils/replaceNumbers";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

const CategoryPieChart = ({ data }) => {
  const safeData = data?.length > 0 ? data : [{ name: "بدون داده", value: 0 }];

  return (
    <div className="h-100 w-full bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800 flex flex-col">
      <h3 className="text-lg font-bold mb-6 text-right dark:text-gray-300">
        توزیع محصولات در دسته‌بندی‌ها
      </h3>

      <div className="flex-1 w-full min-h-62.5">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={safeData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={3}
              cornerRadius="5%"
              dataKey="value"
              nameKey="name"
              animationBegin={0}
              animationDuration={1200}
            >
              {safeData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="none"
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                direction: "rtl",
                textAlign: "right",
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                fontSize: "14px",
                fontFamily: "inherit",
              }}
              itemStyle={{ color: "#374151" }}
              formatter={(value) => e2p(`${value} محصول`)}
            />

            <Legend
              verticalAlign="bottom"
              align="center"
              iconType="circle"
              iconSize={10}
              formatter={(value) => (
                <span className="text-gray-600 dark:text-gray-300 text-xs font-medium mr-2">
                  {e2p(value)}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CategoryPieChart;
