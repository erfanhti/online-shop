"use client";

export default function ChartSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-4 h-6 w-40 rounded bg-gray-300 dark:bg-gray-700"></div>
      <div className="h-64 rounded-xl bg-gray-200 dark:bg-gray-700/50"></div>
    </div>
  );
}
