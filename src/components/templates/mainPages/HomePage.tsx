import { Flame, Sparkles, PercentCircle } from "lucide-react";
import HeroBanner from "@/components/modules/mainPage/HeroBanner";
import QuickCategories from "@/components/modules/mainPage/QuickCategories";
import SectionHeader from "@/components/modules/mainPage/SectionHeader";
import ProductRow from "@/components/modules/mainPage/ProductRow";
import RecentlyViewedSection from "@/components/modules/mainPage/RecentlyViewedSection";
import StatsCounterSection from "@/components/modules/mainPage/StatsCounterSection";
import ScrollReveal from "@/components/elements/ScrollReveal";
import type { IProduct } from "@/models/Product";
import type { ICategory } from "@/models/Category";

interface HomePageProps {
  bestSelling: IProduct[];
  newest: IProduct[];
  discounted: IProduct[];
  categories: ICategory[];
}

function HomePage({
  bestSelling,
  newest,
  discounted,
  categories,
}: HomePageProps) {
  return (
    <div>
      {/* بنر اصلی - کاروسل محصولات پرفروش */}
      <HeroBanner slides={bestSelling.slice(0, 5)} />

      <div className="container mx-auto p-4 flex flex-col gap-10 md:gap-14">
        {/* آمار فروشگاه */}
        <ScrollReveal>
          <StatsCounterSection />
        </ScrollReveal>

        {/* دسته‌بندی‌های سریع */}
        <ScrollReveal>
          <QuickCategories categories={categories} />
        </ScrollReveal>

        {/* پرفروش‌ترین محصولات */}
        {bestSelling?.length > 0 && (
          <ScrollReveal>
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
          </ScrollReveal>
        )}

        {/* محصولات تخفیف‌دار */}
        {discounted?.length > 0 && (
          <ScrollReveal>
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
          </ScrollReveal>
        )}

        {/* جدیدترین محصولات */}
        {newest?.length > 0 && (
          <ScrollReveal>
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
          </ScrollReveal>
        )}

        {/* به‌تازگی بازدید شده (کلاینت-ساید، از localStorage) */}
        <ScrollReveal>
          <RecentlyViewedSection />
        </ScrollReveal>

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
