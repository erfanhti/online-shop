//@ts-nocheck
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Home, Search, ShoppingBag, Heart, User } from 'lucide-react';
import { use } from 'react';
import { CartContext } from '@/context/CartContext';
import { sp } from '@/utils/replaceNumbers';

export default function BottomNavigation() {
  const { cartCount } = use(CartContext);
  const [active, setActive] = useState('home');

  const navItems = [
    { id: 'home', label: 'خانه', icon: Home, href: '/', mobile: true },
    { id: 'search', label: 'جستجو', icon: Search, href: '/filter', mobile: true },
    { id: 'cart', label: 'سبد', icon: ShoppingBag, href: '/cart', mobile: true, badge: cartCount },
    { id: 'wishlist', label: 'علاقه‌مندی', icon: Heart, href: '/dashboard/favorites', mobile: true },
    { id: 'profile', label: 'حساب', icon: User, href: '/dashboard', mobile: true },
  ];

  const mobileItems = navItems.filter((item) => item.mobile);

  return (
    <>
      {/* Bottom Navigation - Mobile Only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/70 dark:bg-slate-800/60 backdrop-blur-glass border-t border-white/20 dark:border-white/10 shadow-glass-lg">
        <div className="flex items-center justify-around h-20 px-2">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setActive(item.id)}
                className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 relative ${
                  isActive
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400'
                }`}
                aria-label={item.label}
              >
                <div
                  className={`flex-center relative ${
                    isActive
                      ? 'bg-primary-100 dark:bg-primary-900/30 rounded-lg p-2'
                      : 'p-2'
                  }`}
                >
                  <Icon size={20} strokeWidth={2} />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-gradient-to-br from-primary-600 to-primary-700 text-white text-xs font-bold rounded-full shadow-md">
                      {sp(item.badge > 9 ? '9+' : item.badge)}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium hidden sm:block">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Spacer to prevent content from being hidden under fixed nav */}
      <div className="md:hidden h-20" />
    </>
  );
}
