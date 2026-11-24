import Image from "next/image";
import Link from "next/link";

export default function HomeBrandBanner() {
  return (
    <section className="container mx-auto mb-8 px-4 sm:mb-10">
      <Link
        href="/filter"
        aria-label="مشاهده محصولات نکست شاپ"
        className="group relative block aspect-[1.79] overflow-hidden rounded-2xl bg-pink-100 shadow-sm ring-1 ring-black/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 sm:rounded-3xl lg:aspect-[2.3]"
      >
        <Image
          src="/images/photo_2026-11-23_00-34-16.jpg"
          alt="نکست شاپ؛ خرید آسان و تحویل سریع"
          fill
          priority
          sizes="100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
        />
      </Link>
    </section>
  );
}
