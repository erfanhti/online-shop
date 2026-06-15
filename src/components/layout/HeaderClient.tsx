//@ts-nocheck
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Store, Menu, Heart, X, ShoppingBag } from 'lucide-react';
import HeaderSearch from '../modules/mainPage/HeaderSearch';
import UserPanelButton from '../elements/UserPanelButton';
import CartIcon from '../modules/mainPage/CartIcon';
import ThemeHandler from '../elements/ThemeHandler';
import CategoryDropDownMenu from '../modules/mainPage/CategoryDropDownMenu';

export default function HeaderClient({ session }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/70 dark:bg-slate-800/60 backdrop-blur-glass border-b border-white/20 dark:border-white/10 shadow-glass-md">
      {/* ردیف اول: لوگو، جستجو و اکشن‌ها */}
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between gap-3 md:gap-6">
          {/* بخش راست: لوگو و منوی همبرگری (موبایل) */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg glass glass-interactive text-slate-900 dark:text-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="p-2.5 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg shadow-glow-primary">
                <Store size={24} color="white" strokeWidth={2} />
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-secondary-500 dark:from-primary-400 dark:to-secondary-400 bg-clip-text text-transparent">
                  نکست شاپ
                </span>
                <span className="text-xs text-primary-600 dark:text-primary-400 font-semibold tracking-wider">
                  Premium Shop
                </span>
              </div>
            </Link>
          </div>

          {/* بخش وسط: نوار جستجوی عریض (دسکتاپ) */}
          <div className="hidden md:block flex-1 max-w-md">
            <HeaderSearch />
          </div>

          {/* بخش چپ: دکمه‌های کاربری، تم و سبد خرید */}
          <div className="flex items-center gap-2 md:gap-3">
            <ThemeHandler />
            <UserPanelButton session={session} />
            <CartIcon />
          </div>
        </div>

        {/* نوار جستجو (موبایل - قرارگیری در ردیف پایین‌تر) */}
        <div className="mt-3 md:hidden">
          <HeaderSearch />
        </div>
      </div>

      {/* ردیف دوم: منوی دسته‌بندی و لینک‌های ناوبری (فقط دسکتاپ) */}
      <nav className="hidden lg:block border-t border-white/20 dark:border-white/10 bg-white/50 dark:bg-slate-800/40 backdrop-blur-glass">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14 gap-6">
            <CategoryDropDownMenu />
            <div className="flex items-center gap-6">
              <Link
                href="/dashboard/favorites"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors group"
              >
                <span>لیست علاقه مندی ها</span>
                <Heart
                  size={16}
                  className="group-hover:fill-primary-600 dark:group-hover:fill-primary-400 transition-colors"
                />
              </Link>
              <Link
                href="#"
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                پرفروش‌ترین‌ها
              </Link>
              <Link
                href="#"
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                تخفیف‌ها
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/20 dark:border-white/10 bg-white/50 dark:bg-slate-800/40 backdrop-blur-glass animate-glass-slide-down">
          <div className="container mx-auto px-4 py-4 space-y-3">
            <CategoryDropDownMenu />
            <div className="space-y-2 pt-2 border-t border-white/20 dark:border-white/10">
              <Link
                href="/dashboard/favorites"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg glass text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-900/30"
              >
                <Heart size={18} />
                <span>لیست علاقه مندی ها</span>
              </Link>
              <button className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg glass text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-900/30">
                <ShoppingBag size={18} />
                <span>پرفروش‌ترین‌ها</span>
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg glass text-sm font-medium hover:bg-primary-50 dark:hover:bg-primary-900/30">
                <span>تخفیف‌ها</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
