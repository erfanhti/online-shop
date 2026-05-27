//@ts-nocheck

import { e2p, randomNumber } from "@/utils/replaceNumbers";

function InputList({ imageLinks, setImageLinks }) {
  const deleteHandler = (id) => {
    if (imageLinks.length === 1) return;
    setImageLinks((prev) => {
      return prev.filter((i) => i.id != id);
    });
  };
  return (
    <div className="flex flex-col gap-4">
      <label className="font-bold text-sky-700 dark:text-sky-500 flex items-center gap-2">
        🖼️ لینک تصاویر محصول
        <span className="text-[10px] font-normal text-gray-400 dark:text-gray-300">
          (حداکثر ۶ تصویر)
        </span>
      </label>

      <div className="grid grid-cols-1 gap-3">
        {imageLinks.map((item, index) => (
          <div
            key={item.id}
            className="group relative flex items-center gap-2 transition-all"
          >
            <span className="text-xs text-gray-400 w-5">{e2p(index + 1)}</span>
            <input
              type="text"
              name="url"
              placeholder="https://image-link.com"
              defaultValue={item.url || ""}
              className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 outline-none transition-all dark:bg-gray-600! dark:text-gray-300!"
            />
            <button
              type="button"
              className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50  dark:hover:text-red-200 dark:hover:bg-red-700/50 rounded-lg transition-colors cursor-pointer"
              onClick={() => deleteHandler(item.id)}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          setImageLinks((prev) => [...prev, { id: randomNumber(), url: "" }])
        }
        disabled={imageLinks.length >= 6}
        className="mt-2 py-2 px-4 border-2 border-dashed border-sky-200 dark:border-sky-500 dark:text-sky-500 text-sky-600 rounded-xl dark:bg-gray-800 hover:bg-sky-50 dark:hover:bg-gray-800/70 transition-all text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        + افزودن فیلد تصویر جدید
      </button>
    </div>
  );
}

export default InputList;
