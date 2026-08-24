"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-800 px-4">
          <div className="max-w-md w-full bg-white dark:bg-gray-700 rounded-2xl shadow-lg p-8 text-center">
            <div className="mb-6 flex justify-center">
              <AlertTriangle className="h-16 w-16 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-200 mb-4">
              مشکلی در کل برنامه پیش آمد
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              متاسفانه مشکلی در پردازش درخواست شما پیش آمد. لطفاً دوباره تلاش
              کنید.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={reset}
                className="flex items-center gap-2 bg-sky-700 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                <RotateCcw size={16} />
                تلاش مجدد
              </button>
              <Link
                href="/"
                className="bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 px-5 py-2.5 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-500 transition"
              >
                بازگشت به خانه
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
