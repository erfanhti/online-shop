import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = createPageMetadata(
  "تماس با ما",
  "برای دریافت راهنمایی و پشتیبانی خرید آنلاین با تیم نکست شاپ در ارتباط باشید.",
);


export default function ContactPage() {
  return (
    <PublicInfoPage
      eyebrow="در کنار شما هستیم"
      title="تماس با ما"
      description="سوالی دارید یا به راهنمایی نیاز دارید؟ همکاران ما با خوشحالی پاسخ‌گوی شما هستند."
      icon={Phone}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { icon: Phone, title: "تلفن پشتیبانی", text: "۰۲۱-۱۲۳۴۵۶۷۸" },
          { icon: Mail, title: "ایمیل", text: "support@nextshop.ir" },
          {
            icon: MapPin,
            title: "نشانی",
            text: "تهران، خیابان ولیعصر، مجتمع نکست شاپ",
          },
          {
            icon: Clock,
            title: "ساعات پاسخ‌گویی",
            text: "شنبه تا پنجشنبه، ۹ تا ۱۸",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="flex items-start gap-4 rounded-2xl border border-gray-100 p-5 dark:border-gray-800 bg-gray-50 dark:bg-gray-800"
          >
            <Icon className="mt-1 shrink-0 text-sky-600" size={24} />
            <div>
              <h2 className="mb-1 font-bold text-gray-900 dark:text-white">
                {title}
              </h2>
              <p className="text-sm leading-7 text-gray-600 dark:text-gray-300">
                {text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </PublicInfoPage>
  );
}
