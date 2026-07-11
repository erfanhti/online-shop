//@ts-nocheck
import { Flame, Sparkles, PercentCircle } from "lucide-react";
import HeroBanner from "@/components/modules/mainPage/HeroBanner";
import QuickCategories from "@/components/modules/mainPage/QuickCategories";
import SectionHeader from "@/components/modules/mainPage/SectionHeader";
import ProductRow from "@/components/modules/mainPage/ProductRow";

function HomePage({ bestSelling, newest, discounted, categories }) {
  return (
    <div>
      {/* بنر اصلی */}
      <HeroBanner />

      <div className="container mx-auto p-4 flex flex-col gap-10 md:gap-14 pb-10">
        {/* دسته‌بندی‌های سریع */}
        <QuickCategories categories={categories} />

        {/* پرفروش‌ترین محصولات */}
        {bestSelling?.length > 0 && (
          <section>
            <SectionHeader
              icon={Flame}
              iconColor="bg-orange-500"
              title="پرفروش‌ترین محصولات"
              subtitle="محصولاتی که بیشترین استقبال را داشته‌اند"
              href="/filter?sort=discount_desc"
            />
            <ProductRow products={bestSelling} />
          </section>
        )}

        {/* محصولات تخفیف‌دار */}
        {discounted?.length > 0 && (
          <section>
            <SectionHeader
              icon={PercentCircle}
              iconColor="bg-red-500"
              title="پیشنهادهای شگفت‌انگیز"
              subtitle="بهترین تخفیف‌های این روزهای فروشگاه"
              href="/filter?hasDiscount=true&sort=discount_desc"
            />
            <ProductRow products={discounted} />
          </section>
        )}

        {/* جدیدترین محصولات */}
        {newest?.length > 0 && (
          <section>
            <SectionHeader
              icon={Sparkles}
              iconColor="bg-sky-500"
              title="جدیدترین محصولات"
              subtitle="تازه‌ترین محصولات اضافه شده به فروشگاه"
              href="/filter?sort=newest"
            />
            <ProductRow products={newest} />
          </section>
        )}

        {/* حالت خالی کلی (اگر هیچ محصولی در فروشگاه نبود) */}
        {!bestSelling?.length && !newest?.length && !discounted?.length && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-gray-100 dark:bg-gray-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
              هنوز محصولی ثبت نشده است
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              به زودی محصولات جذاب اینجا نمایش داده می‌شوند
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;

// //@ts-nocheck
// import AddToCartButton from "@/components/modules/mainPage/AddToCartButton";
// import { e2p, sp } from "@/utils/replaceNumbers";
// import { DollarSign, Image, TrendingUp } from "lucide-react";
// import Link from "next/link";
// import Pagination from "../../modules/Pagination";
// import ProductCard from "../../modules/mainPage/ProductCard";

// function HomePage({ products, totalPages, currentPage }) {
//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 p-4">
//       {products?.map((product) => {
//         return <ProductCard key={product._id} product={product} />;
//       })}
//       <div className="col-span-full">
//         {products?.length > 0 && (
//           <Pagination currentPage={currentPage} totalPages={totalPages} />
//         )}
//       </div>
//     </div>
//   );
// }

// export default HomePage;
