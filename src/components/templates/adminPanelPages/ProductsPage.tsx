//@ts-nocheck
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

function ProductsPage({
  productList,
  categoryList,
  stats,
  totalPages,
  currentPage,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const deleteProductHandler = (id) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div className="relative">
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
                    colSpan="11"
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
                        highlight={searchParams.get("search")}
                      />
                    </td>
                    <td>
                      <span className="bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-lg ">
                        {p.category?.name}
                      </span>
                    </td>
                    <td className="text-sky-600 dark:text-sky-500 font-bold">
                      {sp(p.price)}
                    </td>
                    <td className="text-sky-600 dark:text-sky-500 font-bold">
                      {sp(p.finalPrice)}
                    </td>
                    <td
                      className={`${p.discount > 0 && "text-green-500"} font-medium`}
                    >
                      {e2p(p.discount)}٪
                    </td>
                    <td>
                      <span className={` ${p.stock < 5 ? "text-red-500" : ""}`}>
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
                          <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </Link>
                        {/* دکمه ویرایش */}
                        <Link
                          href={`/panel/products/edit/${p._id}`}
                          className="p-1.5 text-sky-600 dark:hover:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-700/60 rounded-lg transition-colors"
                          title="ویرایش"
                        >
                          <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </Link>
                        {/* دکمه حذف */}
                        <DeleteButton
                          deleteHandler={deleteProductHandler}
                          item={p}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {productList?.length > 0 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        )}
      </div>

      <ConfirmModal actionType="product" />
    </div>
  );
}

export default ProductsPage;
