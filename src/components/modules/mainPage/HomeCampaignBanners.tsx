"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const campaigns = [
  {
    src: "/images/banner_1.png",
    alt: "پیشنهادهای منتخب و کالاهای دیجیتال با قیمت مناسب",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
  {
    src: "/images/banner_2.png",
    alt: "تخفیف محصولات دیجیتال و لوازم جانبی",
    href: "/filter?hasDiscount=true&sort=discount_desc",
  },
];

export default function HomeCampaignBanners() {
  const [activeIndex, setActiveIndex] = useState(0);
  const goTo = useCallback((index: number) => {
    setActiveIndex((index + campaigns.length) % campaigns.length);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % campaigns.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-label="پیشنهادهای ویژه" className="hidden w-full md:block">
      <div className="relative aspect-[1.45] w-full overflow-hidden sm:aspect-[1.6] lg:aspect-[1.8]">
        {campaigns.map((campaign, index) => (
          <Link
            key={campaign.src}
            href={campaign.href}
            aria-label={campaign.alt}
            aria-hidden={index !== activeIndex}
            tabIndex={index === activeIndex ? 0 : -1}
            className={`absolute inset-0 transition-opacity duration-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-400 ${
              index === activeIndex
                ? "z-10 opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={campaign.src}
              alt={campaign.alt}
              fill
              priority={index === 0}
              sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1279px) calc(100vw - 48px), 1200px"
              className="rounded-lg"
            />
          </Link>
        ))}

        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="اسلاید قبلی"
          className="absolute right-0! top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/30 text-sky-800 shadow-md transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 sm:right-4 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="اسلاید بعدی"
          className="absolute left-0! top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/30 text-sky-800 shadow-md transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 sm:left-4 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/25 px-3 py-2 backdrop-blur-sm sm:bottom-4">
          {campaigns.map((campaign, index) => (
            <button
              key={campaign.src}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`رفتن به اسلاید ${index + 1}`}
              aria-current={index === activeIndex}
              className={`h-2 rounded-full transition-all ${
                index === activeIndex ? "w-6 bg-white" : "w-2 bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
