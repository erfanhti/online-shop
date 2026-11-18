import { Store, Users, ShieldCheck } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = createPageMetadata(
  "درباره ما",
  "با نکست شاپ و تجربه خرید آنلاین ساده، مطمئن و مشتری‌محور آن آشنا شوید.",
);

export default function AboutPage() {
  return (
    <PublicInfoPage
      eyebrow="آشنایی با نکست شاپ"
      title="درباره ما"
      description="نکست شاپ با هدف ساختن تجربه‌ای ساده، مطمئن و دوست‌داشتنی برای خرید آنلاین شکل گرفته است."
      icon={Store}
    >
      <div className="grid gap-6 sm:grid-cols-3">
        {[
          {
            icon: Users,
            title: "مشتری‌محوری",
            text: "نیاز و رضایت شما، مهم‌ترین بخش تصمیم‌های ماست.",
          },
          {
            icon: ShieldCheck,
            title: "اعتماد و کیفیت",
            text: "محصولات و خدمات را با دقت انتخاب و ارائه می‌کنیم.",
          },
          {
            icon: Store,
            title: "خرید آسان",
            text: "همه‌چیز را ساده کرده‌ایم تا خریدی لذت‌بخش داشته باشید.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-2xl bg-gray-50 p-5 dark:bg-gray-800"
          >
            <Icon className="mb-4 text-sky-600" size={26} />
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
