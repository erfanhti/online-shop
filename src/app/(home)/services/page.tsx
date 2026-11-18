import { Headphones, PackageCheck, RefreshCcw, Truck } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = createPageMetadata(
  "خدمات ما",
  "ارسال سریع، پشتیبانی همراه و بسته‌بندی مطمئن از خدمات نکست شاپ هستند.",
);


export default function ServicesPage() {
  return (
    <PublicInfoPage
      eyebrow="بیشتر از یک فروشگاه"
      title="خدمات ما"
      description="خدمات نکست شاپ برای این طراحی شده‌اند که از انتخاب تا دریافت سفارش، کنار شما باشیم."
      icon={Headphones}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {[
          {
            icon: Truck,
            title: "ارسال سریع",
            text: "سفارش شما با بسته‌بندی مناسب و در سریع‌ترین زمان ارسال می‌شود.",
          },
          {
            icon: Headphones,
            title: "پشتیبانی همراه",
            text: "برای پاسخ‌گویی به پرسش‌ها و حل مشکلات، در کنار شما هستیم.",
          },
          {
            icon: PackageCheck,
            title: "بسته‌بندی مطمئن",
            text: "محصولات با دقت بررسی و آماده ارسال می‌شوند.",
          },
          {
            icon: RefreshCcw,
            title: "بازگشت آسان",
            text: "فرایند بازگشت کالا را شفاف و ساده طراحی کرده‌ایم.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-2xl border border-gray-100 p-6 dark:border-gray-800"
          >
            <Icon className="mb-4 text-sky-600" size={28} />
            <h2 className="mb-2 font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            <p className="text-sm leading-7 text-gray-600 dark:text-gray-300">
              {text}
            </p>
          </div>
        ))}
      </div>
    </PublicInfoPage>
  );
}
