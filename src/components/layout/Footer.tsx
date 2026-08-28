"use client";

import { Heart, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const Footer = () => {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const socialMediaIconStyle =
    "p-2 rounded-lg bg-gray-800/50 dark:bg-gray-700 hover:text-gray-300 text-gray-400 transition-all duration-300 hover:-translate-y-1";
  return (
    <footer className="w-full bg-sky-800 dark:bg-gray-800 backdrop-blur-md border-t dark:border-gray-800 border-sky-800 text-gray-300 rtl py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* بخش اصلی فوتر */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* ستون اول: درباره برند */}
          <div className="md:col-span-1 flex flex-col space-y-4">
            <div className="flex items-center gap-2 text-white font-bold text-xl">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="p-2.5 bg-sky-600 rounded-2xl dark:shadow-none">
                  <Store size={26} color="white" strokeWidth={2} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-black dark:text-white tracking-tight leading-none ">
                    نکست شاپ
                  </span>
                  <span className="text-[10px] text-gray-300 font-bold tracking-widest uppercase">
                    Next.js Shop
                  </span>
                </div>
              </Link>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              ما در تلاشیم تا بهترین خدمات و تجربه‌ی کاربری را در دنیای وب برای
              شما خلق کنیم. خلاقیت، مأموریت ماست.
            </p>
          </div>

          {/* ستون دوم: دسترسی سریع */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4 border-r-2 border-sky-500 pr-2">
              دسترسی سریع
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="hover:text-sky-500 transition-colors duration-200 block py-1"
                >
                  صفحه اصلی
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="hover:text-sky-500 transition-colors duration-200 block py-1"
                >
                  خدمات ما
                </Link>
              </li>
              <li>
                <Link
                  href="/tracking"
                  className="hover:text-sky-500 transition-colors duration-200 block py-1"
                >
                  پیگیری سفارش
                </Link>
              </li>
            </ul>
          </div>

          {/* ستون سوم: پشتیبانی */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4 border-r-2 border-sky-500 pr-2">
              پشتیبانی
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/faq"
                  className="hover:text-sky-500 transition-colors duration-200 block py-1"
                >
                  سوالات متداول
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-sky-500 transition-colors duration-200 block py-1"
                >
                  تماس با ما
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-sky-500 transition-colors duration-200 block py-1"
                >
                  درباره ما
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col space-y-4">
            <h3 className="text-white font-semibold text-base border-r-2 border-sky-500 pr-2">
              همراه ما باشید
            </h3>
            <p className="text-sm text-gray-300">
              آخرین اخبار و به‌روزرسانی‌ها را دنبال کنید.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" aria-label="Github" className={socialMediaIconStyle}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className={socialMediaIconStyle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className={socialMediaIconStyle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              <a
                href="#"
                aria-label="Telegram"
                className={socialMediaIconStyle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" x2="11" y1="2" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-400 dark:border-gray-700  pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-300">
          <div>
            <p>© {currentYear ?? ""} تمام حقوق این وب‌سایت محفوظ است.</p>
          </div>
          <div className="flex items-center gap-1 text-gray-300">
            <span>طراحی شده با</span>
            <Heart
              size={12}
              className="text-rose-500 fill-rose-500 animate-pulse"
            />
            <span>در محیط React</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
