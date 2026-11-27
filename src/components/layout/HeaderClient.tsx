"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Store,
  Menu,
  Heart,
  X,
  Info,
  Phone,
  HelpCircle,
  BriefcaseBusiness,
  PackageSearch,
  Search,
} from "lucide-react";
import HeaderSearch from "../modules/mainPage/HeaderSearch";
import UserPanelButton from "../elements/UserPanelButton";
import CartIcon from "../elements/CartIcon";
import ThemeHandler from "../elements/ThemeHandler";
import CategoryDropDownMenu from "../modules/mainPage/CategoryDropDownMenu";
import type { Session } from "next-auth";

interface HeaderClientProps {
  session: Session | null;
}

export default function HeaderClient({ session }: HeaderClientProps) {
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const closeMenu = () => setIsOpenMenu(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        {/* ردیف اول: لوگو، جستجو و اکشن‌ها */}
        <div className="container mx-auto px-4 pb-2 pt-3">
          <div className="flex items-center justify-between gap-4 md:gap-8">
            {/* بخش راست: لوگو و منوی همبرگری (موبایل) */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsOpenMenu(true)}
                className="lg:hidden p-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-800 rounded-xl transition-colors"
                aria-label="Open Menu"
              >
                <Menu size={26} strokeWidth={1.5} />
              </button>

              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="p-2.5 bg-sky-600 rounded-2xl">
                  <Store size={26} color="white" strokeWidth={2} />
                </div>
                <div className="hidden sm:flex flex-col">
                  <span className="text-xl font-black text-gray-900 dark:text-white tracking-tight leading-none">
                    نکست شاپ
                  </span>
                  <span className="text-[10px] text-sky-600 font-bold tracking-widest uppercase mt-1">
                    Next.js Shop
                  </span>
                </div>
              </Link>
            </div>

            {/* بخش وسط: نوار جستجوی عریض (دسکتاپ) */}
            <div className="hidden md:block w-xl max-w-xl">
              <HeaderSearch />
            </div>

            {/* بخش چپ: دکمه‌های کاربری، تم و سبد خرید */}
            <div className="flex items-center gap-2 md:gap-4">
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen((isOpen) => !isOpen)}
                className="md:hidden p-2.5 flex items-center justify-center rounded-2xl cursor-pointer transition transform active:scale-95 text-sky-600 dark:text-sky-400 hover:text-white hover:bg-sky-600 shadow-md bg-sky-50 dark:bg-sky-950/60"
                aria-label={isMobileSearchOpen ? "بستن جستجو" : "جستجوی محصولات"}
                aria-expanded={isMobileSearchOpen}
                aria-controls="mobile-product-search"
              >
                <Search strokeWidth={1.5} className="transition-colors" />
              </button>
              <ThemeHandler />
              <UserPanelButton session={session} />
              <CartIcon />
            </div>
          </div>

          {/* نوار جستجو (موبایل - قرارگیری در ردیف پایین‌تر) */}
          <div
            id="mobile-product-search"
            aria-hidden={!isMobileSearchOpen}
            className={`grid overflow-visible transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out md:hidden ${isMobileSearchOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}
          >
            <div className="min-h-0 overflow-visible">
              <HeaderSearch />
            </div>
          </div>
        </div>

        {/* ردیف دوم: منوی دسته‌بندی و لینک‌های ناوبری (فقط دسکتاپ) */}
        <nav className="hidden lg:block bg-white dark:bg-gray-900">
          <div className="container mx-auto px-4">
            <div className="flex items-center h-12 gap-6">
              <CategoryDropDownMenu />
              <div className="flex items-center gap-6 text-sm font-medium text-gray-600 dark:text-gray-300">
                <div className="cursor-pointer flex items-center gap-1.5 group">
                  <Link
                    href="/dashboard/favorites"
                    className="group-hover:text-sky-600 transition-colors"
                  >
                    لیست علاقه مندی ها
                  </Link>
                  <Heart
                    size={14}
                    strokeWidth={3}
                    className="group-hover:text-red-600 group-hover:fill-red-600 transition-colors"
                  />
                </div>
                <Link
                  href="/tracking"
                  className="hover:text-sky-600 cursor-pointer transition-colors"
                >
                  پیگیری سفارش
                </Link>
                <Link
                  href="/about"
                  className="hover:text-sky-600 cursor-pointer transition-colors"
                >
                  درباره ما
                </Link>
                <Link
                  href="/faq"
                  className="hover:text-sky-600 cursor-pointer transition-colors"
                >
                  سوالات متداول
                </Link>
                <Link
                  href="/contact"
                  className="hover:text-sky-600 cursor-pointer transition-colors"
                >
                  تماس با ما
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* --- بخش منوی کشویی موبایل (Mobile Drawer) --- */}
      <div className="lg:hidden">
        {/* Mobile Overlay */}
        {isOpenMenu && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-60"
            onClick={closeMenu}
          />
        )}

        {/* Mobile Sidebar */}
        <aside
          className={`
            fixed top-0 right-0 h-full w-70 bg-white dark:bg-gray-900 
            border-l border-gray-200 dark:border-gray-800 
            flex flex-col shadow-2xl z-70
            transition-transform duration-300 ease-in-out
            ${isOpenMenu ? "translate-x-0" : "translate-x-full"}
          `}
        >
          {/* Drawer Header & Close Button */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-sky-600 rounded-xl">
                <Store size={22} color="white" strokeWidth={2} />
              </div>
              <span className="text-lg font-black text-gray-900 dark:text-white tracking-tight">
                نکست شاپ
              </span>
            </div>
            <button
              className="text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-xl transition-colors"
              onClick={closeMenu}
            >
              <X size={24} />
            </button>
          </div>

          {/* Drawer Content (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
            {/* نکته مهم: اینجا onClick={closeMenu} را برداشتیم تا 
              باز کردن منوی دسته‌بندی باعث بسته شدن کل سایدبار نشود 
            */}
            <div className="mb-2">
              <CategoryDropDownMenu closeMenu={closeMenu} />
            </div>

            <nav className="flex flex-col gap-1.5 mt-2 border-t border-gray-100 dark:border-gray-800 pt-4">
              <Link
                href="/dashboard/favorites"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-gray-800 dark:hover:text-white rounded-xl transition-all font-medium text-sm"
              >
                <Heart size={20} strokeWidth={1.5} />
                لیست علاقه مندی ها
              </Link>

              <Link
                href="/tracking"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-gray-800 dark:hover:text-white rounded-xl transition-all font-medium text-sm"
              >
                <PackageSearch size={20} strokeWidth={1.5} />
                پیگیری سفارش
              </Link>
              <Link
                href="/about"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-gray-800 dark:hover:text-white rounded-xl transition-all font-medium text-sm"
              >
                <Info size={20} strokeWidth={1.5} />
                درباره ما
              </Link>
              <Link
                href="/contact"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-gray-800 dark:hover:text-white rounded-xl transition-all font-medium text-sm"
              >
                <Phone size={20} strokeWidth={1.5} />
                تماس با ما
              </Link>
              <Link
                href="/faq"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-gray-800 dark:hover:text-white rounded-xl transition-all font-medium text-sm"
              >
                <HelpCircle size={20} strokeWidth={1.5} />
                سوالات متداول
              </Link>
              <Link
                href="/services"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 text-gray-600 dark:text-gray-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-gray-800 dark:hover:text-white rounded-xl transition-all font-medium text-sm"
              >
                <BriefcaseBusiness size={20} strokeWidth={1.5} />
                خدمات ما
              </Link>
            </nav>
          </div>
        </aside>
      </div>
    </>
  );
}
