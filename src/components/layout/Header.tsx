//@ts-nocheck
//Header.tsx

import Link from "next/link";
import { sp } from "@/utils/replaceNumbers";
import { getCartCount } from "@/utils/getCartCount";
import CartIcon from "../modules/CartIcon";
import ThemeHandler from "../elements/ThemeHandler";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import {
  Search,
  User,
  ShoppingCart,
  Menu,
  Store,
  ChevronDown,
} from "lucide-react";
import HeaderSearch from "../modules/HeaderSearch";
import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import UserPanelButton from "../elements/UserPanelButton";
import CategoryDropDownMenu from "../modules/CategoryDropDownMenu";

export default async function Header() {
  const session = await getServerSession(authOptions);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-22 flex items-center justify-between gap-8">
        {/* بخش راست: لوگو */}
        <div className="flex items-center gap-4">
          <button className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl">
            <Menu size={24} strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="p-2.5 bg-sky-600 rounded-2xl dark:shadow-none">
                <Store size={26} color="white" strokeWidth={2} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black dark:text-white tracking-tight leading-none">
                  نکست شاپ
                </span>
                <span className="text-[10px] text-sky-600 font-bold tracking-widest uppercase">
                  Next.js Shop
                </span>
              </div>
            </Link>
            <CategoryDropDownMenu />
          </div>
        </div>

        {/* بخش وسط: نوار جستجوی پیشرفته */}
        <HeaderSearch />

        {/* بخش چپ: اکشن‌ها */}
        <div className="flex items-center gap-3 text-sm">
          <ThemeHandler />
          {/* پنل کاربری */}
          <UserPanelButton session={session} />

          {/* سبد خرید شیشه‌ای */}
          <CartIcon />
        </div>
      </div>
    </header>
  );
}
