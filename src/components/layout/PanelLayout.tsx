//@ts-nocheck
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Home,
  PlusCircle,
  Layers,
  Grid,
  Users,
  LogOut,
  Menu,
  X,
  Percent,
  ShoppingBag,
} from "lucide-react";
import ThemeHandler from "../elements/ThemeHandler";
import { useState } from "react";

function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isOpenMenu, setIsOpenMenu] = useState(false);

  const activeClass = (path) =>
    pathname === path
      ? "bg-sky-700 dark:bg-sky-700 text-white shadow-md shadow-sky-100 dark:shadow-sky-950"
      : "text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-300 hover:text-gray-900";

  const closeMenu = () => setIsOpenMenu(false);

  return (
    <div className="relative min-h-screen bg-gray-50 dark:bg-gray-700 flex flex-col">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full h-22 bg-white/40 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-8">
          <Link
            href="/panel"
            className="text-sky-700 dark:text-sky-500 font-bold text-3xl tracking-tight"
          >
            پنل ادمین
          </Link>
          <nav className="hidden md:flex gap-6 text-md font-medium text-gray-500 dark:text-gray-300">
            <Link href="/" className="hover:text-sky-600 transition-colors">
              وب‌سایت
            </Link>
            <Link href="#" className="hover:text-sky-600 transition-colors">
              پشتیبانی
            </Link>
            <Link href="#" className="hover:text-sky-600 transition-colors">
              گزارشات
            </Link>
          </nav>
        </div>

        <div className="hidden md:flex gap-4 items-center">
          <ThemeHandler />
          <SignOutButton />
        </div>

        {/* Hamburger */}
        <button
          className="md:hidden text-gray-700 dark:text-gray-300"
          onClick={() => setIsOpenMenu(!isOpenMenu)}
          aria-label="Toggle menu"
        >
          <Menu className="w-7 h-7" />
        </button>
      </header>

      <div className="flex pt-20 h-screen overflow-hidden">
        {/* Mobile Overlay */}
        {isOpenMenu && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            onClick={closeMenu}
          />
        )}

        {/* Sidebar - Desktop + Mobile Drawer */}
        <aside
          className={`
            fixed md:static top-20 inset-y-0 right-0 w-72 bg-white dark:bg-gray-800 
            border-l border-gray-200 dark:border-gray-700 p-4 
            flex flex-col gap-2 shadow-xl md:shadow-[2px_0_10px_rgba(0,0,0,0.02)]
            z-50 md:z-auto
            transition-transform duration-300 ease-in-out
            ${isOpenMenu ? "translate-x-0" : "translate-x-full md:translate-x-0"}`}
        >
          {/* Close Button - Mobile */}
          <div className="px-4 pt-4 mb-2 text-sm tracking-widest text-gray-400 dark:text-gray-400 font-bold flex justify-between items-center">
            <span>منوی اصلی</span>
            <button
              className="md:hidden text-gray-500 dark:text-gray-400"
              onClick={closeMenu}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-1.5 font-medium text-sm [&_a]:dark:text-gray-300">
            <Link
              href="/panel"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel")}`}
            >
              <Home className="w-5 h-5" />
              داشبورد
            </Link>

            <Link
              href="/panel/products/add"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel/products/add")}`}
            >
              <PlusCircle className="w-5 h-5" />
              افزودن محصول
            </Link>

            <Link
              href="/panel/products"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel/products")}`}
            >
              <Layers className="w-5 h-5" />
              لیست محصولات
            </Link>

            <Link
              href="/panel/category"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel/category")}`}
            >
              <Grid className="w-5 h-5" />
              مدیریت دسته‌بندی‌ها
            </Link>

            <Link
              href="/panel/users"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel/users")}`}
            >
              <Users className="w-5 h-5" />
              لیست کاربرها
            </Link>

            <Link
              href="/panel/orders"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel/orders")}`}
            >
              <ShoppingBag className="w-5 h-5" />
              مدیریت سفارشات
            </Link>

            <Link
              href="/panel/coupons"
              onClick={closeMenu}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass("/panel/coupons")}`}
            >
              <Percent className="w-5 h-5" />
              مدیریت کد های تخفیف
            </Link>
          </nav>

          {/* Footer Section */}
          <div className="mt-auto">
            <div className="mb-4 md:hidden flex justify-between">
              <SignOutButton />
              <ThemeHandler />
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-600">
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed text-center">
                خوش آمدید! شما با سطح دسترسی{" "}
                <b className="text-sky-600 dark:text-sky-500">مدیر کل</b> وارد
                شده‌اید.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-700 p-4 md:p-6">
          <div className="max-w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default Layout;

function SignOutButton() {
  return (
    <div className="flex gap-3 text-md">
      <button
        onClick={() => signOut()}
        className="relative p-3 flex gap-2 items-center flex-row-reverse md:flex-row text-sm rounded-2xl bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white transition-all duration-300 group shadow-sm hover:shadow-red-200 dark:hover:shadow-none cursor-pointer"
      >
        خروج
        <LogOut strokeWidth={1.5} className="scale-x-[-1]" />
      </button>
    </div>
  );
}
