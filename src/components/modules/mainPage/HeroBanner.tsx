//@ts-nocheck
import Link from "next/link";
import { ShoppingBag, Sparkles, ShieldCheck, Truck } from "lucide-react";

function HeroBanner() {
  return (
    <section className="relative w-full bg-linear-to-l overflow-hidden from-sky-700 via-sky-600 to-sky-500 dark:from-sky-900 dark:via-sky-800 dark:to-sky-700 p-4 lg:py-14 mb-8">
      {/* دایره‌های دکوراتیو */}
      <div className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 bg-white/30 rounded-full blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-10 w-72 h-72 bg-white/20 rounded-full blur-2xl" />

      <div className="flex flex-col items-start gap-6 container mx-auto px-4">
        <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
          <Sparkles className="w-3.5 h-3.5" />
          فروشگاه اینترنتی نکست شاپ
        </span>

        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          خرید آسان، تحویل سریع
          <br />
          <span className="text-sky-100">بهترین محصولات با بهترین قیمت</span>
        </h1>

        <p className="text-sky-50/90 text-sm md:text-base leading-relaxed max-w-lg">
          هزاران محصول متنوع با کیفیت تضمین‌شده و ارسال سریع، منتظر شماست. همین
          حالا خرید خود را شروع کنید.
        </p>

        <Link
          href="/filter"
          className="flex items-center gap-2 bg-white text-sky-700 font-bold px-6 py-3.5 rounded-xl hover:bg-sky-50 transition-all duration-300 shadow-lg active:scale-95"
        >
          <ShoppingBag className="w-5 h-5" />
          مشاهده محصولات
        </Link>

        {/* بج‌های اعتماد */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <div className="flex items-center gap-2 text-white/90 text-xs font-medium">
            <ShieldCheck className="w-4 h-4" />
            پرداخت امن
          </div>
          <div className="flex items-center gap-2 text-white/90 text-xs font-medium">
            <Truck className="w-4 h-4" />
            ارسال سریع
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
