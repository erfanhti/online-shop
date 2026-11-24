import Image from "next/image";

const services = [
  { src: "/images/photo_2026-11-23_00-34-37.jpg", alt: "ارسال سریع سفارش‌ها در کمترین زمان به سراسر ایران" },
  { src: "/images/photo_2026-11-23_00-34-46.jpg", alt: "پرداخت امن و ارسال سریع با تضمین کیفیت" },
  { src: "/images/photo_2026-11-23_00-34-50.jpg", alt: "ضمانت ۷ روز بازگشت کالا و تضمین سلامت فیزیکی" },
  { src: "/images/photo_2026-11-23_00-34-54.jpg", alt: "پشتیبانی ۲۴ ساعته و مشاوره آنلاین خرید" },
];

export default function HomeServiceBanners() {
  return (
    <section aria-label="خدمات و مزایای خرید" className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {services.map((service) => (
        <div key={service.src} className="relative aspect-[1.79] overflow-hidden rounded-xl bg-sky-50 ring-1 ring-black/5 sm:rounded-2xl">
          <Image
            src={service.src}
            alt={service.alt}
            fill
            sizes="(max-width: 639px) 48vw, (max-width: 1023px) 46vw, 25vw"
            className="object-cover"
          />
        </div>
      ))}
    </section>
  );
}
