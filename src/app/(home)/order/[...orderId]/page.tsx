import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ثبت سفارش",
  description: "نمایش وضعیت ثبت و پرداخت سفارش در نکست شاپ.",
  robots: { index: false, follow: false },
};

export const instant = false;

interface OrderPageProps {
  params: Promise<{ orderId: string[] }>;
  searchParams: Promise<{
    orderNum?: string;
    orderNumber?: string;
  }>;
}

export default function Order({ params, searchParams }: OrderPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="detail" />}>
      <OrderContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function OrderContent({ params, searchParams }: OrderPageProps) {
  await connection();

  const {
    orderId: [id],
  } = await params;

  const { orderNum, orderNumber } = await searchParams;

  try {
    return (
      <div className="min-h-full  flex items-center justify-center px-4 my-20 max-lg:my-8">
        <div className="max-w-md w-full">
          {/* Success Icon */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-emerald-200 flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-emerald-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div className="absolute inset-0 rounded-full bg-emerald-400 opacity-20 animate-ping" />
            </div>
          </div>

          {/* Card */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md border border-gray-100 dark:border-gray-800 border-t-0 overflow-hidden">
            <div className="p-8 text-center">
              <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                سفارش با موفقیت ثبت شد
              </h1>
              <p className="text-gray-400  text-sm mb-8">
                پرداخت شما تأیید شد و سفارش در حال پردازش است.
              </p>

              {/* Transaction details */}
              <div className="bg-gray-50 dark:bg-gray-700  rounded-xl p-5 space-y-3 text-right mb-8">
                {orderNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">شماره سفارش</span>
                    <span className="font-mono text-gray-700 dark:text-gray-200 text-sm font-medium tracking-wide">
                      {orderNumber}
                    </span>
                  </div>
                )}
                {orderNum && (
                  <>
                    <div className="h-px bg-gray-200 dark:bg-gray-600" />
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">
                        شماره تراکنش
                      </span>
                      <span className="font-mono text-gray-700 dark:text-gray-200 text-sm font-medium tracking-wide">
                        {orderNum}
                      </span>
                    </div>
                  </>
                )}
                {id && (
                  <>
                    <div className="h-px bg-gray-200 dark:bg-gray-600" />
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">شناسه سفارش</span>
                      <span className="font-mono text-gray-700 dark:text-gray-200 text-sm font-medium">
                        #{id}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* CTA */}
              <div className="flex flex-col gap-3">
                {orderNumber && (
                  <Link
                    href={`/tracking`}
                    className="block w-full py-3 px-6 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-500 transition-colors duration-200"
                  >
                    پیگیری سفارش
                  </Link>
                )}
                <Link
                  href="/"
                  className="block w-full py-3 px-6 bg-sky-700 hover:bg-sky-600 text-white text-sm font-medium rounded-xl transition-colors duration-200"
                >
                  بازگشت به فروشگاه
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-gray-400 text-xs mt-6">
            رسید سفارش به ایمیل شما ارسال خواهد شد.
          </p>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Order result details Error :", error);
    throw new Error("خطا در دریافت اطلاعات صفحه نتیجه سفارش");
  }
}
