import React from "react";
import { Settings, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

interface SpecRow {
  id: string;
  key: string;
  value: string;
}

interface SpecListProps {
  specRows: SpecRow[];
  setSpecRows: React.Dispatch<React.SetStateAction<SpecRow[]>>;
}

function SpecList({ specRows, setSpecRows }: SpecListProps) {
  const changeHandler = (
    id: string,
    field: keyof Pick<SpecRow, "key" | "value">,
    value: string,
  ) => {
    setSpecRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const deleteHandler = (id: string) => {
    if (specRows.length === 1) return;
    setSpecRows((prev) => prev.filter((item) => item.id !== id));
  };

  const addRowHandler = () => {
    if (specRows.length >= 10) return;
    setSpecRows((prev) => [...prev, { id: uuidv4(), key: "", value: "" }]);
  };

  const inputStyle =
    "w-full p-2.5 bg-white dark:bg-gray-700 rounded-xl text-sm border border-gray-200 dark:border-gray-600 outline-none transition-all focus:ring-1 focus:ring-sky-500 dark:text-white";

  return (
    <div className="flex flex-col gap-4">
      {/* عنوان اصلی */}
      <label className="font-bold text-sky-700 dark:text-sky-500 flex items-center gap-2">
        <Settings size={18} />
        مشخصات فنی
      </label>

      {/* بنر راهنمای کوچک */}
      <div className="bg-sky-50/50 dark:bg-gray-800/50 p-3 rounded-xl border border-sky-100 dark:border-gray-800 flex gap-4 text-[11px] text-sky-700 dark:text-sky-400 mb-2">
        <span className="font-bold">راهنما:</span>
        <span>مشخصه: رنگ</span>
        <span>|</span>
        <span>توضیحات: آبی اقیانوسی</span>
      </div>

      {/* لیست ردیف‌ها */}
      <div className="space-y-3">
        {specRows?.map((spec) => (
          <div key={spec.id} className="flex gap-2 items-end group">
            {/* فیلد نام مشخصه */}
            <div className="flex-1 space-y-1">
              <label className="text-[10px] text-gray-400 dark:text-gray-300 pr-2">
                نام مشخصه
              </label>
              <input
                type="text"
                name="key"
                placeholder="رنگ"
                value={spec.key}
                onChange={(e) => changeHandler(spec.id, "key", e.target.value)}
                className={inputStyle}
              />
            </div>

            {/* فیلد توضیحات */}
            <div className="flex-2 space-y-1">
              <label className="text-[10px] text-gray-400 dark:text-gray-300 pr-2">
                توضیحات
              </label>
              <input
                type="text"
                name="value"
                placeholder="آبی اقیانوسی"
                value={spec.value}
                onChange={(e) =>
                  changeHandler(spec.id, "value", e.target.value)
                }
                className={inputStyle}
              />
            </div>

            {/* دکمه حذف ردیف */}
            <button
              type="button"
              disabled={specRows.length === 1}
              className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50  dark:hover:text-red-200 dark:hover:bg-red-700/50 rounded-lg transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              onClick={() => deleteHandler(spec.id)}
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>

      {/* دکمه ایجاد ردیف جدید */}
      <button
        type="button"
        onClick={addRowHandler}
        disabled={specRows.length >= 10}
        className="mt-2 py-2.5 px-4 border-2 border-dashed border-sky-200 dark:border-gray-700 text-sky-600 dark:text-sky-500 rounded-xl dark:bg-gray-800 hover:bg-sky-50 dark:hover:bg-gray-700/50 transition-all text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        + افزودن مشخصه جدید
      </button>
    </div>
  );
}

export default SpecList;
