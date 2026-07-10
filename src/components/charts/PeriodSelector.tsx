// @ts-nocheck
"use client";

import { PERIOD_OPTIONS } from "./chartConstants";

interface PeriodSelectorProps {
  period: string;
  onChange: (period: string) => void;
  customStart: string;
  customEnd: string;
  onCustomChange: (type: "start" | "end", value: string) => void;
}
export default function PeriodSelector({
  period,
  onChange,
  customStart,
  customEnd,
  onCustomChange,
}: PeriodSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              period === opt.key
                ? "bg-sky-700 text-white border-sky-700 shadow-sm"
                : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-sky-500"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {period === "custom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={customStart}
            onChange={(e) => onCustomChange("start", e.target.value)}
            className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 outline-none focus:ring-1 focus:ring-sky-500"
          />
          <span className="text-gray-400 text-xs">تا</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => onCustomChange("end", e.target.value)}
            className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>
      )}
    </div>
  );
}
// export default function PeriodSelector({
//   period,
//   onChange,
//   customStart,
//   customEnd,
//   onCustomChange,
// }: PeriodSelectorProps) {
//   return (
//     <div className="flex flex-wrap items-center gap-2">
//       {PERIOD_OPTIONS.map((opt) => (
//         <button
//           key={opt.key}
//           onClick={() => onChange(opt.key)}
//           className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
//             period === opt.key
//               ? "bg-sky-700 text-white border-sky-700 shadow-sm"
//               : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-sky-500"
//           }`}
//         >
//           {opt.label}
//         </button>
//       ))}

//       {period === "custom" && (
//         <div className="flex items-center gap-2 mt-2 w-full">
//           <input
//             type="date"
//             value={customStart}
//             onChange={(e) => onCustomChange("start", e.target.value)}
//             className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 outline-none focus:ring-1 focus:ring-sky-500"
//           />
//           <span className="text-gray-400 text-xs">تا</span>
//           <input
//             type="date"
//             value={customEnd}
//             onChange={(e) => onCustomChange("end", e.target.value)}
//             className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 outline-none focus:ring-1 focus:ring-sky-500"
//           />
//         </div>
//       )}
//     </div>
//   );
// }
