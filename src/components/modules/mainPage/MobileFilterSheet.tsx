"use client";

import {
  useRef,
  useState,
  useEffect,
  type ReactNode,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { X, Filter } from "lucide-react";

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

const CLOSE_THRESHOLD = 120; // پیکسل جابجایی برای بستن خودکار شیت

export default function MobileFilterSheet({
  isOpen,
  onClose,
  children,
}: MobileFilterSheetProps) {
  const [mounted, setMounted] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const startYRef = useRef<number>(0);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setDragY(0);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 250);
  };

  // ─── منطق درگ (لمسی) ───
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    startYRef.current = e.touches[0].clientY;
    setIsDragging(true);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const currentY = e.touches[0].clientY;
    const delta = currentY - startYRef.current;
    if (delta > 0) setDragY(delta); // فقط کشیدن به سمت پایین مجاز است
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (dragY > CLOSE_THRESHOLD) {
      handleClose();
    } else {
      setDragY(0);
    }
  };

  if (!mounted || (!isOpen && !isClosing)) return null;

  return createPortal(
    <div className="fixed inset-0 z-999 md:hidden">
      {/* Overlay */}
      <div
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isClosing || !isOpen ? "opacity-0" : "opacity-100"
        }`}
        onClick={handleClose}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translateY(${isClosing || !isOpen ? "100%" : `${dragY}px`})`,
          transition: isDragging ? "none" : "transform 300ms ease-out",
        }}
        className="absolute bottom-0 left-0 right-0 max-h-[85vh] bg-white dark:bg-gray-800 rounded-t-3xl shadow-2xl flex flex-col"
      >
        {/* دستگیره کشیدن */}
        <div className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
        </div>

        {/* هدر */}
        <div className="flex items-center justify-between px-5 pb-3 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Filter size={18} />
            فیلترها
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* محتوا (اسکرول‌شونده) */}
        <div className="overflow-y-auto p-5 pb-8">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
