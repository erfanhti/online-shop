//@ts-nocheck

import { e2p, randomNumber } from "@/utils/replaceNumbers";
import { Settings, Trash2 } from "lucide-react";

function SpecList({ specRows, setSpecRows }) {
  const deleteHandler = (id) => {
    if (specRows.length === 1) return;

    setSpecRows((prev) => {
      return prev.filter((i) => i.id != id);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <label className="font-bold text-sky-700 dark:text-sky-500 flex items-center gap-2">
        <Settings size={18} />
        مشخصات فنی
      </label>

      {/* بنر راهنمای کوچک */}
      <div className="bg-sky-50/50 dark:bg-gray-800 p-3 rounded-xl border border-sky-100 dark:border-gray-800 flex gap-4 text-[11px] text-sky-700 dark:text-sky-500 mb-2">
        <span className="font-bold">راهنما:</span>
        <span>مشخصه: رنگ</span>
        <span>|</span>
        <span>توضیحات: آبی اقیانوسی</span>
      </div>

      <div className="space-y-3">
        {specRows?.map((spec, index) => (
          <div key={spec.id} className="flex gap-2 items-end group">
            <div className="flex-1 space-y-1">
              <label className="text-[10px] text-gray-400 dark:text-gray-300 pr-2">
                نام مشخصه
              </label>
              <input
                type="text"
                name="key"
                placeholder="مشخصه"
                defaultValue={spec.key || ""}
                className="w-full p-2.5 bg-white rounded-xl text-sm focus:ring-1 focus:ring-sky-500 outline-none transition-all"
              />
            </div>
            <div className="flex-2 space-y-1">
              <label className="text-[10px] text-gray-400 dark:text-gray-300 pr-2">
                توضیحات
              </label>
              <input
                type="text"
                name="value"
                placeholder="مقدار"
                defaultValue={spec.value || ""}
                className="w-full p-2.5 bg-white rounded-xl text-sm focus:ring-1 focus:ring-sky-500 outline-none transition-all"
              />
            </div>
            <button
              type="button"
              className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-200 dark:hover:bg-red-700/50 rounded-xl transition-colors cursor-pointer"
              onClick={() => deleteHandler(spec.id)}
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          setSpecRows((prev) => [
            ...prev,
            { id: randomNumber(), key: "", value: "" },
          ])
        }
        disabled={specRows.length >= 10}
        className="mt-2 py-2 px-4 border-2 border-dashed border-sky-200 dark:border-sky-500 dark:text-sky-500 text-sky-600 rounded-xl dark:bg-gray-800 hover:bg-sky-50 dark:hover:bg-gray-800/70 transition-all text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        + افزودن مشخصه جدید
      </button>
    </div>
  );
}

export default SpecList;
