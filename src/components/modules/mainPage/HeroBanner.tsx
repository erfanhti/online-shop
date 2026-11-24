"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { sp } from "@/utils/replaceNumbers";
import {
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
  ChevronRight,
  ChevronLeft,
  ImageIcon,
} from "lucide-react";

const AUTOPLAY_INTERVAL = 5000;

interface HeroSlide {
  _id: string;
  name: string;
  images: {
    id: string;
    url: string;
  }[];
  finalPrice?: number;
  price: number;
  discount: number;
}

interface HeroBannerProps {
  slides: HeroSlide[];
}

function HeroBanner({ slides = [] }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasSlides = slides.length > 0;
  const slidesCount = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (!slidesCount) return;

      setActiveIndex(((index % slidesCount) + slidesCount) % slidesCount);
    },
    [slidesCount],
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!hasSlides || slidesCount <= 1) return;

    timerRef.current = setInterval(next, AUTOPLAY_INTERVAL);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [next, hasSlides, slidesCount]);

  const resetAutoplay = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (slidesCount > 1) {
      timerRef.current = setInterval(next, AUTOPLAY_INTERVAL);
    }
  };

  const currentSlide = hasSlides ? slides[activeIndex] : null;

  return (
    <section className="relative mb-8 w-full overflow-hidden bg-linear-to-l from-sky-700 via-sky-600 to-sky-500 p-4 dark:from-sky-900 dark:via-sky-800 dark:to-sky-700 sm:p-6 lg:py-10">
      <div className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 bg-white/30 rounded-full blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-10 w-72 h-72 bg-white/20 rounded-full blur-2xl" />

      <div className="relative container mx-auto px-4">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col items-start gap-4 sm:gap-5 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              فروشگاه اینترنتی نکست شاپ
            </span>

            <h1 className="text-2xl font-black leading-tight text-white sm:text-3xl md:text-5xl">
              خرید آسان، تحویل سریع
              <br />
              <span className="text-sky-100">
                بهترین محصولات با بهترین قیمت
              </span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-sky-50/90 md:text-base">
              هزاران محصول متنوع با کیفیت تضمین‌شده و ارسال سریع، منتظر شماست.
              همین حالا خرید خود را شروع کنید.
            </p>

            <Link
              href="/filter"
              className="flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-3.5 font-bold text-sky-700 shadow-lg transition-all duration-300 hover:bg-sky-50 active:scale-95 sm:px-6"
            >
              <ShoppingBag className="w-5 h-5" />
              مشاهده محصولات
            </Link>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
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

          {hasSlides && currentSlide && (
            <div className="min-w-0 lg:col-span-6">
              <div className="relative rounded-2xl border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-md sm:rounded-3xl sm:p-5">
                <Link
                  href={`/product/${currentSlide._id}`}
                  className="flex min-w-0 items-center gap-3 sm:gap-5"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white/20 sm:h-36 sm:w-36 sm:rounded-2xl">
                    {currentSlide.images && currentSlide.images.length > 0 ? (
                      <Image
                        src={currentSlide.images[0].url}
                        alt={currentSlide.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="text-white/50" size={40} />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <span className="inline-flex w-fit items-center gap-1 bg-amber-400 text-amber-900 text-[10px] font-black px-2.5 py-1 rounded-full">
                      پرفروش‌ترین
                    </span>

                    <h3 className="text-white font-bold text-lg line-clamp-1">
                      {currentSlide.name}
                    </h3>

                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-black text-white sm:text-xl">
                        {sp(currentSlide.finalPrice)}
                      </span>

                      <span className="text-sky-100 text-xs">تومان</span>
                    </div>

                    {currentSlide.discount > 0 && (
                      <span className="text-xs text-sky-100 line-through">
                        {sp(currentSlide.price)} تومان
                      </span>
                    )}
                  </div>
                </Link>

                {slidesCount > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        prev();
                        resetAutoplay();
                      }}
                      aria-label="اسلاید قبلی"
                      className="absolute -right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white text-sky-700 rounded-full shadow-lg flex items-center justify-center hover:bg-sky-50 transition cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        next();
                        resetAutoplay();
                      }}
                      aria-label="اسلاید بعدی"
                      className="absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white text-sky-700 rounded-full shadow-lg flex items-center justify-center hover:bg-sky-50 transition cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <div className="flex justify-center gap-1.5 mt-4">
                      {slides.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            goTo(i);
                            resetAutoplay();
                          }}
                          aria-label={`رفتن به اسلاید ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            i === activeIndex
                              ? "bg-white w-6"
                              : "bg-white/40 w-1.5"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
