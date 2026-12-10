"use client";

import { e2p, sp } from "@/utils/replaceNumbers";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import FilterSection from "@/components/modules/adminPanel/FilterSection";
import StatsCard from "@/components/modules/adminPanel/StatsCard";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import Link from "next/link";
import SearchInput from "@/components/modules/adminPanel/SearchInput";
import HighlightText from "@/components/elements/HighlightText";
import Pagination from "@/components/modules/Pagination";
import DeleteButton from "@/components/elements/DeleteButton";
import { FileSearchCorner, SquarePen } from "lucide-react";
import type { IProduct } from "@/models/Product";
import type { ICategory } from "@/models/Category";
import TimedDiscountIndicator from "@/components/modules/adminPanel/TimedDiscountIndicator";

interface ProductStats {
  totalCount: number;
  totalStock: number;
  totalValue: number;
  outOfStock: number;
}

type ProductWithCategory = Omit<IProduct, "category"> & {
  _id: string;
  category: ICategory | null;
};

function getCategoryPath(
  category: ICategory | null,
  categories: ICategory[],
): string {
  if (!category) return "بدون دسته‌بندی";

  const categoryById = new Map(categories.map((item) => [item._id, item]));
  const path: string[] = [];
  let current: ICategory | undefined = category;
  const visited = new Set<string>();

  while (current && !visited.has(current._id)) {
    path.unshift(current.name);
    visited.add(current._id);
    current = current.parentId ? categoryById.get(current.parentId) : undefined;
  }

  return path.join(" / ");
}

interface ProductsPageProps {
  productList: ProductWithCategory[];
  categoryList: ICategory[];
  stats: ProductStats;
  totalPages: number;
  currentPage: number;
}

function ProductsPage({
  productList,
  categoryList,
  stats,
  totalPages,
  currentPage,
}: ProductsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const deleteProductHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div>
      <SearchInput />
      <FilterSection categoryList={categoryList} />

      <div className="grid grid-cols-2 my-4 xl:grid-cols-4 gap-4">
        <StatsCard
          title="تعداد محصولات"
          value={sp(stats.totalCount)}
          name="totalCount"
        />
        <StatsCard
          title="موجودی کل انبار"
          value={sp(stats.totalStock)}
          name="totalStock"
        />
        <StatsCard
          title="ارزش کل انبار (تومان)"
          value={sp(stats.totalValue)}
          name="totalValue"
        />
        <StatsCard
          title="کالاهای ناموجود"
          value={sp(stats.outOfStock)}
          name="outOfStock"
        />
      </div>
      <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800">
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-md">
          <table className="w-full text-md text-right text-gray-600 dark:text-gray-300">
            {/* هدر جدول با استایل تخت و فونت برجسته */}
            <thead className="bg-gray-200/70 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
              <tr className="[&_th]:px-4 [&_th]:py-5 font-bold">
                <th className="text-center w-12">#</th>
                <th>نام محصول</th>
                <th>دسته بندی</th>
                <th>قیمت اصلی(تومان)</th>
                <th>قیمت با تخفیف(تومان)</th>
                <th>تخفیف</th>
                <th>موجودی</th>
                <th>تاریخ ساخت</th>
                <th>امتیاز</th>
                <th>وضعیت</th>
                <th className="text-center">عملیات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
              {!productList || productList.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="py-6 text-center text-xl text-gray-400 dark:text-gray-300 italic"
                  >
                    محصولی جهت نمایش وجود ندارد!
                  </td>
                </tr>
              ) : (
                productList.map((p, index) => (
                  <tr
                    key={p._id}
                    className="hover:bg-blue-50/40 dark:hover:bg-gray-600/30 transition-colors duration-200 [&_td]:px-4 [&_td]:py-4 whitespace-nowrap"
                  >
                    <td className="text-center font-medium text-gray-400">
                      {e2p(index + 1 + (currentPage - 1) * 10)}
                    </td>
                    <td className="font-semibold text-gray-900 dark:text-gray-300">
                      <HighlightText
                        text={p.name}
                        highlight={searchParams.get("search") as string}
                      />
                    </td>
                    <td>
                      <span className="bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-lg ">
                        {getCategoryPath(p.category, categoryList)}
                      </span>
                    </td>
                    <td className="text-sky-600 dark:text-sky-500 font-bold">
                      {sp(p.price)}
                    </td>
                    <td className="text-sky-600 dark:text-sky-500 font-bold">
                      {sp(p.finalPrice)}
                    </td>
                    <td
                      className={`${p.discount > 0 && "text-green-500"}  font-medium`}
                    >
                      {e2p(p.discount)}٪
                      <TimedDiscountIndicator
                        discount={p.discount}
                        endsAt={p.discountEndsAt}
                      />
                    </td>
                    <td>
                      <span
                        className={`${p.stock <= 5 && "text-red-500"} ${p.stock <= 10 && p.stock > 5 && "text-amber-500"}`}
                      >
                        {sp(p.stock)}
                      </span>
                    </td>
                    <td className=" text-gray-500 dark:text-gray-400 tabular-nums">
                      {new Date(p.createdAt).toLocaleDateString("fa-IR")}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500">★</span>
                        {e2p(p.rating)}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-medium ${
                          p.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-700/60 dark:text-emerald-300"
                            : "bg-red-100 text-red-700 dark:bg-red-700/60 dark:text-red-200"
                        }`}
                      >
                        {p.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="text-center">
                      <div className="flex items-center justify-center gap-2 [&_button]:cursor-pointer">
                        {/* دکمه مشاهده */}
                        <Link
                          href={`/panel/products/${p._id}`}
                          className="p-1.5 text-emerald-600 dark:hover:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-700/60 rounded-lg transition-colors"
                          title="مشاهده جزئیات بیشتر"
                        >
                          <FileSearchCorner size={24} />
                        </Link>
                        {/* دکمه ویرایش */}
                        <Link
                          href={`/panel/products/edit/${p._id}`}
                          className="p-1.5 text-sky-600 dark:hover:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-700/60 rounded-lg transition-colors"
                          title="ویرایش"
                        >
                          <SquarePen />
                        </Link>
                        {/* دکمه حذف */}
                        <DeleteButton
                          onClick={() => deleteProductHandler(p._id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        )}
      </div>

      <ConfirmModal actionType="product" />
    </div>
  );
}

export default ProductsPage;
