import Link from "next/link";
import { XCircle } from "lucide-react";
import { connection } from "next/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پرداخت ناموفق",
  description: "نتیجه پرداخت سفارش و راهنمای بررسی دوباره آن در نکست شاپ.",
  robots: { index: false, follow: false },
};

interface PaymentFailedProps {
  searchParams: Promise<{
    orderId?: string;
    status?: string;
  }>;
}

async function PaymentFailed({ searchParams }: PaymentFailedProps) {
  await connection();

  const { orderId, status } = await searchParams;

  try {
    const needsReview = status === "review";

    return (
      <div className="min-h-full flex items-center justify-center px-4 my-20 max-lg:my-8">
        <div className="max-w-md w-full">
          {/* آیکون خطا */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <XCircle
                  className="w-12 h-12 text-red-600 dark:text-red-400"
                  strokeWidth={1.5}
                />
              </div>
            </div>
          </div>

          {/* کارت */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="p-8 text-center">
              {needsReview && (
                <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                  پرداخت ثبت شده اما نهایی‌سازی سفارش کامل نشده است؛ وضعیت سفارش
                  نیازمند بررسی است.
                </div>
              )}
              <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                پرداخت ناموفق بود
              </h1>
              <p className="text-gray-400 text-sm mb-8">
                متاسفانه پرداخت شما با مشکل مواجه شد یا توسط شما لغو گردید.
                می‌توانید دوباره تلاش کنید یا با پشتیبانی در تماس باشید.
              </p>

              {orderId && (
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-5 mb-8">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">شناسه سفارش</span>
                    <span className="font-mono text-gray-700 dark:text-gray-200 text-sm font-medium">
                      #{orderId}
                    </span>
                  </div>
                </div>
              )}

              {/* دکمه‌ها */}
              <div className="flex flex-col gap-3">
                <Link
                  href="/checkout"
                  className="block w-full py-3 px-6 bg-sky-700 hover:bg-sky-600 text-white text-sm font-medium rounded-xl transition-colors duration-200"
                >
                  تلاش مجدد برای پرداخت
                </Link>
                <Link
                  href="/"
                  className="block w-full py-3 px-6 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
                >
                  بازگشت به فروشگاه
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Payment failed page Error :", error);
    throw new Error("خطا در دریافت اطلاعات صفحه پرداخت ناموفق");
  }
}

export default PaymentFailed;
