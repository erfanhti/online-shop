"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ThemeHandler from "../elements/ThemeHandler";
import SignOutButton from "../elements/SignOutButton";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  Store,
  MapPin,
  Wallet,
  MessageSquare,
  UserStar,
  Bell,
} from "lucide-react";
import NotificationBell from "@/components/modules/notifications/NotificationBell";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface DashboardUser {
  name: string;
  email: string;
  createdAt: string;
  role: "USER" | "ADMIN";
}

interface UserDashboardLayoutProps {
  children: React.ReactNode;
  user: DashboardUser | null;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/orders", label: "سفارشات من", icon: ShoppingBag },
  { href: "/dashboard/wallet", label: "کیف پول", icon: Wallet },
  { href: "/dashboard/address", label: "آدرس های من", icon: MapPin },
  { href: "/dashboard/profile", label: "ویرایش پروفایل", icon: User },
  { href: "/dashboard/favorites", label: "علاقه‌مندی‌ها", icon: Heart },
  {
    href: "/dashboard/tickets",
    label: "تیکت‌های پشتیبانی",
    icon: MessageSquare,
  },
  { href: "/dashboard/notifications", label: "اعلان‌ها", icon: Bell },
];

export default function UserDashboardLayout({
  children,
  user,
}: UserDashboardLayoutProps) {
  const pathname = usePathname();
  const [isOpenMenu, setIsOpenMenu] = useState(false);

  useEffect(() => {
    if (!isOpenMenu) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, [isOpenMenu]);

  const isActive = (item: NavItem): boolean => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  const activeClass = (item: NavItem): string =>
    isActive(item)
      ? "bg-sky-700 dark:bg-sky-700 text-white shadow-md shadow-sky-100 dark:shadow-sky-950"
      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white";

  const closeMenu = () => setIsOpenMenu(false);

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky md:fixed top-0 z-50 w-full h-20 bg-white/40 dark:bg-gray-900 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 shadow-sm">
        <div>
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 text-sky-700 dark:text-sky-500 font-bold text-2xl md:text-3xl tracking-tight"
          >
            <User
              className="text-sky-700 dark:text-sky-500"
              size={28}
              strokeWidth={2.8}
            />
            پنل کاربری
          </Link>
        </div>

        <div className="hidden md:flex gap-4 items-center">
          <NotificationBell />
          <ThemeHandler />
          <SignOutButton />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <NotificationBell />
          <button
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-xl transition-colors"
            onClick={() => setIsOpenMenu(!isOpenMenu)}
            aria-label="Toggle menu"
          >
            <Menu size={26} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <div className="md:flex md:pt-20 md:h-screen md:overflow-hidden">
        {/* Mobile Overlay */}
        {isOpenMenu && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
            onClick={closeMenu}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed md:static inset-y-0 right-0 h-full w-72 z-60 bg-white dark:bg-gray-800
            border-l border-gray-200 dark:border-gray-700 p-4
            flex flex-col gap-2 shadow-xl
            md:z-auto
            transition-transform duration-300 ease-in-out
            ${isOpenMenu ? "translate-x-0" : "translate-x-full md:translate-x-0"}`}
        >
          <div className="px-4 pt-4 mb-2 text-sm tracking-widest text-gray-400 dark:text-gray-400 font-bold flex justify-between items-center">
            <span>منوی کاربری</span>
            <button className="md:hidden text-gray-500" onClick={closeMenu}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-1.5 font-medium text-sm">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${activeClass(item)}`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
            <p className="mb-2 px-3 text-xs font-bold text-gray-400 dark:text-gray-500">
              دسترسی سریع
            </p>
            <nav className="flex flex-col gap-1.5 font-medium text-sm">
              <Link
                href="/"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl p-3 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
              >
                <Store className="h-5 w-5" />
                فروشگاه
              </Link>
              {user?.role === "ADMIN" && (
                <Link
                  href="/panel"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl p-3 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                >
                  <UserStar className="h-5 w-5" />
                  پنل ادمین
                </Link>
              )}
            </nav>
          </div>

          {/* Footer */}
          <div className="mt-auto">
            <div className="mb-4 md:hidden flex justify-between">
              <SignOutButton />
              <ThemeHandler />
            </div>
            {user && (
              <div className="max-md:hidden p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-600">
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed text-center">
                  خوش اومدی{" "}
                  <b className="text-sky-600 dark:text-sky-500">{user.name}</b>
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 text-center truncate">
                  {user.email}
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="p-4 md:flex-1 md:overflow-y-auto md:p-6">
          <div className="max-w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
