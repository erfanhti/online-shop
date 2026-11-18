import { HelpCircle } from "lucide-react";
import PublicInfoPage from "@/components/templates/mainPages/PublicInfoPage";
import { createPageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = createPageMetadata(
  "سوالات متداول",
  "پاسخ سوالات متداول درباره سفارش، پرداخت، ارسال و بازگشت کالا در نکست شاپ.",
);


const questions = [
  {
    q: "چطور سفارش خود را پیگیری کنم؟",
    a: "از بخش پیگیری سفارش در سایت، کد سفارش خود را وارد کنید.",
  },
  {
    q: "روش‌های پرداخت چیست؟",
    a: "پرداخت آنلاین و پرداخت از کیف پول در نکست شاپ فعال است.",
  },
  {
    q: "آیا امکان مرجوعی کالا وجود دارد؟",
    a: "بله، مطابق شرایط بازگشت کالا می‌توانید درخواست خود را ثبت کنید.",
  },
  {
    q: "چطور با پشتیبانی تماس بگیرم؟",
    a: "از طریق صفحه تماس با ما یا تلفن پشتیبانی با ما در ارتباط باشید.",
  },
];

export default function FaqPage() {
  return (
    <PublicInfoPage
      eyebrow="پاسخ پرسش‌های شما"
      title="سوالات متداول"
      description="پاسخ کوتاه به پرسش‌هایی که بیشتر از ما پرسیده می‌شود."
      icon={HelpCircle}
    >
      <div className="space-y-3">
        {questions.map(({ q, a }) => (
          <details
            key={q}
            className="group rounded-2xl bg-gray-50 p-5 dark:bg-gray-800"
          >
            <summary className="cursor-pointer list-none font-bold text-gray-900 marker:hidden dark:text-white">
              {q}
              <span className="float-left text-sky-600 transition-transform group-open:rotate-45">
                ＋
              </span>
            </summary>
            <p className="mt-4 border-t border-gray-200 pt-4 text-sm leading-8 text-gray-600 dark:border-gray-700 dark:text-gray-300">
              {a}
            </p>
          </details>
        ))}
      </div>
    </PublicInfoPage>
  );
}
