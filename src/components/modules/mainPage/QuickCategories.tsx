import Link from "next/link";
import { Grid3x3 } from "lucide-react";

interface Category {
  name: string;
  _id: string;
}

interface QuickCategoriesProps {
  categories: Category[];
}

// رنگ‌های چرخشی برای آیکون دسته‌بندی‌ها
const COLORS = [
  "bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400",
  "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
  "bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
  "bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400",
  "bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400",
  "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400",
  "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400",
];

function QuickCategories({ categories }: QuickCategoriesProps) {
  if (!categories || categories.length === 0) return null;

  return (
    <section>
      <div className="flex items-center gap-2 mb-5">
        <span className="w-1.5 h-6 bg-sky-500 rounded-full" />
        <h2 className="text-lg md:text-xl font-black text-gray-900 dark:text-white">
          دسته‌بندی‌ها
        </h2>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-6 lg:grid-cols-7">
        {categories.map((cat, index) => (
          <Link
            key={cat._id}
            href={`/filter?category=${cat._id}`}
            className="group flex w-28 shrink-0 snap-start flex-col items-center gap-2.5 rounded-2xl border border-gray-100 bg-white p-4 transition-all duration-300 hover:border-sky-200 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-sky-800 sm:w-auto"
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${COLORS[index % COLORS.length]} group-hover:scale-110 transition-transform duration-300`}
            >
              <Grid3x3 className="w-5 h-5" />
            </div>
            <span className="text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 text-center line-clamp-1">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default QuickCategories;
