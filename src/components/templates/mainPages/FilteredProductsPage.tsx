//@ts-nocheck
"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import ProductCard from "@/components/modules/mainPage/ProductCard";
import ProductListItem from "@/components/modules/mainPage/ProductListItem";
import Pagination from "@/components/modules/Pagination";
import { Filter, Search, LayoutGrid, List, Menu } from "lucide-react";
import SidebarFiltersSection from "@/components/modules/mainPage/SidebarFiltersSection";
import TopFilterSection from "@/components/modules/mainPage/TopFilterSection";
import ActiveFilterChips from "@/components/modules/mainPage/ActiveFilterChips";
import MobileFilterSheet from "@/components/modules/mainPage/MobileFilterSheet";

function FilteredProductsPage({
  productList,
  categoryList,
  totalPages,
  currentPage,
  totalCount,
  currentView,
  filterCounts,
}) {
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const changeViewHandler = (view) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="container mx-auto my-4 p-4">
      {/* موبایل فیلتر هدر */}
      <div className="md:hidden sticky top-0 z-40 rounded-xl bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
        <h1 className="text-base font-bold dark:text-white flex items-center gap-2">
          <Filter size={20} />
          فیلترها
        </h1>
        <button
          onClick={() => setIsMobileFilterOpen(true)}
          className="p-2 bg-sky-50 dark:bg-sky-700/40 text-sky-600 dark:text-sky-300 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-700/60 transition-colors"
        >
          <Menu />
        </button>
      </div>

      {/* محتوای اصلی */}
      <div className="max-w-full max-md:mt-2">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          {/* Sidebar - فیلترها (دسکتاپ) */}
          <aside className="hidden md:block md:col-span-3">
            <div className="sticky top-38 bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-800">
              <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3.5">
                <h3 className="dark:text-gray-300 font-bold text-sm md:text-base flex items-center gap-2">
                  <Filter />
                  فیلترها
                </h3>
              </div>
              <div className="p-4">
                <SidebarFiltersSection
                  categoryList={categoryList}
                  filterCounts={filterCounts}
                />
              </div>
            </div>
          </aside>

          {/* Bottom Sheet - فیلترها (موبایل) */}
          <MobileFilterSheet
            isOpen={isMobileFilterOpen}
            onClose={() => setIsMobileFilterOpen(false)}
          >
            <SidebarFiltersSection
              categoryList={categoryList}
              filterCounts={filterCounts}
            />
          </MobileFilterSheet>

          {/* محتوای اصلی - محصولات */}
          <main className="relative md:col-span-9 p-4 max-xl:pt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800">
            <div className="flex flex-col gap-3 my-4">
              <div className="flex justify-between items-center w-full gap-3">
                <h2 className="max-lg:hidden text-3xl font-bold dark:text-gray-300 pr-2">
                  محصولات
                </h2>

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                  <TopFilterSection totalCount={totalCount} />

                  {/* Toggle گرید / لیست */}
                  <div className="max-xl:absolute max-xl:top-2 max-xl:left-2  flex items-center bg-gray-100 dark:bg-gray-700 rounded-xl shrink-0">
                    <button
                      type="button"
                      onClick={() => changeViewHandler("grid")}
                      aria-label="نمایش گرید"
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        currentView === "grid"
                          ? "bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-400 shadow-sm"
                          : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      }`}
                    >
                      <LayoutGrid size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => changeViewHandler("list")}
                      aria-label="نمایش لیست"
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        currentView === "list"
                          ? "bg-white dark:bg-gray-600 text-sky-600 dark:text-sky-400 shadow-sm"
                          : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      }`}
                    >
                      <List size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* چیپ‌های فیلتر فعال */}
              <ActiveFilterChips categoryList={categoryList} />
            </div>

            {/* شبکه / لیست محصولات */}
            {productList && productList.length > 0 ? (
              <div className="space-y-8">
                {currentView === "list" ? (
                  <div className="flex flex-col gap-4 mt-2">
                    {productList.map((product) => (
                      <ProductListItem key={product._id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                    {productList.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center pt-8">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                    />
                  </div>
                )}
              </div>
            ) : (
              /* حالت خالی */
              <div className="flex items-center justify-center py-16 md:py-24">
                <div className="text-center">
                  <div className="bg-gray-100 dark:bg-gray-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                    محصولی یافت نشد
                  </h3>
                  <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 max-w-fit mx-auto">
                    لطفاً فیلترهای خود را تغییر دهید و دوباره سعی کنید
                  </p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default FilteredProductsPage;

// //@ts-nocheck
// "use client";

// import { useState } from "react";
// import ProductCard from "@/components/modules/mainPage/ProductCard";
// import Pagination from "@/components/modules/Pagination";
// import { Filter, Search } from "lucide-react";
// import SidebarFiltersSection from "@/components/modules/mainPage/SidebarFiltersSection";
// import TopFilterSection from "@/components/modules/mainPage/TopFilterSection";

// function FilteredProductsPage({
//   productList,
//   categoryList,
//   totalPages,
//   currentPage,
//   totalCount,
// }) {
//   const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

//   return (
//     <div className="container mx-auto my-4">
//       {/* موبایل فیلتر هدر */}
//       <div className="md:hidden sticky top-0 z-40 rounded-xl bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3  flex justify-between items-center">
//         <h1 className="text-base font-bold dark:text-white flex items-center gap-2">
//           <Filter size={20} />
//           فیلترها
//         </h1>
//         <button
//           onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
//           className="p-2 bg-sky-50 dark:bg-sky-700/40 text-sky-600 dark:text-sky-300 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-700/60 transition-colors"
//         >
//           <svg
//             xmlns="http://www.w3.org/2000/svg"
//             width="20"
//             height="20"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <line x1="4" x2="20" y1="6" y2="6" />
//             <line x1="4" x2="20" y1="12" y2="12" />
//             <line x1="4" x2="20" y1="18" y2="18" />
//           </svg>
//         </button>
//       </div>

//       {/* محتوای اصلی */}
//       <div className="max-w-full ">
//         <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 ">
//           {/* Sidebar - فیلترها */}
//           <aside
//             className={`md:col-span-3 ${
//               isMobileFilterOpen ? "block " : "hidden md:block"
//             }`}
//           >
//             <div className="max-md:mt-2 sticky top-34.5 bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-800">
//               {/* هدر فیلتر */}
//               <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3.5">
//                 <h3 className="dark:text-gray-300 font-bold text-sm md:text-base flex items-center gap-2">
//                   <Filter />
//                   فیلترها
//                 </h3>
//               </div>

//               {/* بخش فیلترها */}
//               <div className="p-4">
//                 <SidebarFiltersSection categoryList={categoryList} />
//               </div>
//             </div>
//           </aside>

//           {/* محتوای اصلی - محصولات */}
//           <main className="md:col-span-9 p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800">
//             <div className=" flex justify-between items-center my-4">
//               <h2 className="max-lg:hidden text-3xl font-bold dark:text-gray-300 pr-2">
//                 محصولات
//               </h2>
//               <TopFilterSection totalCount={totalCount} />
//             </div>

//             {/* شبکه محصولات */}
//             {productList && productList.length > 0 ? (
//               <div className="space-y-8">
//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
//                   {productList?.map((product) => (
//                     <ProductCard key={product._id} product={product} />
//                   ))}
//                 </div>

//                 {/* Pagination */}
//                 {totalPages > 1 && (
//                   <div className="flex justify-center pt-8">
//                     <Pagination
//                       currentPage={currentPage}
//                       totalPages={totalPages}
//                     />
//                   </div>
//                 )}
//               </div>
//             ) : (
//               /* حالت خالی */
//               <div className="flex items-center justify-center py-16 md:py-24">
//                 <div className="text-center">
//                   <div className="bg-gray-100 dark:bg-gray-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
//                     <Search className="w-10 h-10 text-gray-400 dark:text-gray-500" />
//                   </div>
//                   <h3 className="text-xl md:text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">
//                     محصولی یافت نشد
//                   </h3>
//                   <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 max-w-fit mx-auto">
//                     لطفاً فیلترهای خود را تغییر دهید و دوباره سعی کنید
//                   </p>
//                 </div>
//               </div>
//             )}
//           </main>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default FilteredProductsPage;
