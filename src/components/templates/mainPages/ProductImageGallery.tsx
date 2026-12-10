"use client";

import Image from "next/image";
import React, { useState } from "react";
import { ChevronRight, ChevronLeft, ZoomIn, ImageIcon } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";

interface IImages {
  url: string;
  id: string;
}

interface ProductImageGalleryProps {
  images: IImages[];
  productName: string;
  discount: number;
  discountEndsAt?: string | Date | null;
}

export default function ProductImageGallery({
  images,
  productName,
  discount,
  discountEndsAt,
}: ProductImageGalleryProps) {
  const validImages = images?.filter((img) => img?.url) || [];
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{
    x: number;
    y: number;
  }>({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const prev = (): void =>
    setActiveIndex((i) => (i === 0 ? validImages.length - 1 : i - 1));
  const next = (): void =>
    setActiveIndex((i) => (i === validImages.length - 1 ? 0 : i + 1));

  const hasImages = validImages.length > 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Main Image */}
      <div
        className="relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 group cursor-zoom-in select-none"
        onMouseEnter={() => hasImages && setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        {hasImages ? (
          <>
            <Image
              src={validImages[activeIndex]?.url}
              alt={`${productName} - تصویر ${activeIndex + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-fill transition-transform duration-300"
              style={
                isZoomed
                  ? {
                      transform: "scale(1.2)",
                      transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                    }
                  : {}
              }
            />
            {/* Zoom indicator */}
            {!isZoomed && (
              <div className="absolute bottom-3 left-3 bg-black/50 text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn size={12} />
                بزرگ‌نمایی
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon
              size={100}
              className="text-gray-300 dark:text-gray-600"
            />
          </div>
        )}

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-3 right-3 bg-red-600 dark:bg-red-400 text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg">
            {e2p(discount)}٪ تخفیف
          </div>
        )}
        {discount > 0 && discountEndsAt && (
          <DiscountCountdown endsAt={discountEndsAt} className="absolute top-3 left-3" />
        )}

        {/* Nav arrows */}
        {validImages.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 dark:bg-gray-800/80 dark:text-gray-300 backdrop-blur rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-white dark:hover:bg-gray-700 cursor-pointer"
            >
              <ChevronRight size={18}/>
            </button>
            <button
              onClick={next}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 dark:bg-gray-800/80 dark:text-gray-300 backdrop-blur rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-white dark:hover:bg-gray-700 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
          </>
        )}

        {/* Counter */}
        {validImages.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-lg">
            {activeIndex + 1}/{validImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {validImages?.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {validImages?.map((img, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                index === activeIndex
                  ? "border-sky-500 shadow-md dark:shadow-sky-900"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-400"
              }`}
            >
              {img.url ? (
                <Image
                  src={img.url}
                  alt={`thumbnail ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon
                  size={45}
                  className="text-gray-300 dark:text-gray-600"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
