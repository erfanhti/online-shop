//@ts-nocheck
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import HeaderClient from "./HeaderClient";

export default async function Header() {
  const session = await getServerSession(authOptions);

  return <HeaderClient session={session} />;
}

// //@ts-nocheck

// import Link from "next/link";
// import { getServerSession } from "next-auth";
// import { authOptions } from "@/app/api/auth/[...nextauth]/route";
// import { Store, Menu, Heart } from "lucide-react";
// import HeaderSearch from "../modules/mainPage/HeaderSearch";
// import UserPanelButton from "../elements/UserPanelButton";
// import CartIcon from "../elements/CartIcon";
// import ThemeHandler from "../elements/ThemeHandler";
// import CategoryDropDownMenu from "../modules/mainPage/CategoryDropDownMenu";

// export default async function Header() {
//   const session = await getServerSession(authOptions);

//   return (
//     <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
//       {/* ردیف اول: لوگو، جستجو و اکشن‌ها */}
//       <div className="container mx-auto px-4 pb-2 pt-3">
//         <div className="flex items-center justify-between gap-4 md:gap-8">
//           {/* بخش راست: لوگو و منوی همبرگری (موبایل) */}
//           <div className="flex items-center gap-4">
//             <button className="lg:hidden p-2 text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-xl transition-colors">
//               <Menu size={26} strokeWidth={1.5} />
//             </button>

//             <Link href="/" className="flex items-center gap-2.5 group">
//               <div className="p-2.5 bg-sky-600 rounded-2xl">
//                 <Store size={26} color="white" strokeWidth={2} />
//               </div>
//               <div className="hidden sm:flex flex-col">
//                 <span className="text-xl font-black text-gray-900 dark:text-white tracking-tight leading-none">
//                   نکست شاپ
//                 </span>
//                 <span className="text-[10px] text-sky-600 font-bold tracking-widest uppercase mt-1">
//                   Next.js Shop
//                 </span>
//               </div>
//             </Link>
//           </div>

//           {/* بخش وسط: نوار جستجوی عریض (دسکتاپ) */}
//           <div className="hidden md:block w-xl">
//             <HeaderSearch />
//           </div>

//           {/* بخش چپ: دکمه‌های کاربری، تم و سبد خرید */}
//           <div className="flex items-center gap-2 md:gap-4">
//             <ThemeHandler />
//             <UserPanelButton session={session} />
//             <CartIcon />
//           </div>
//         </div>

//         {/* نوار جستجو (موبایل - قرارگیری در ردیف پایین‌تر) */}
//         <div className="mt-3 md:hidden">
//           <HeaderSearch />
//         </div>
//       </div>

//       {/* ردیف دوم: منوی دسته‌بندی و لینک‌های ناوبری (فقط دسکتاپ) */}
//       <nav className="hidden lg:block bg-white dark:bg-gray-900">
//         <div className="container mx-auto px-4">
//           <div className="flex items-center h-12 gap-6">
//             <CategoryDropDownMenu />
//             <div className="flex items-center gap-6 text-sm font-medium text-gray-600 dark:text-gray-300">
//               <div className="cursor-pointer flex items-center gap-1.5 group">
//                 <Link
//                   href="/dashboard/favorites"
//                   className="group-hover:text-sky-600 transition-colors"
//                 >
//                   لیست علاقه مندی ها
//                 </Link>
//                 <Heart
//                   size={14}
//                   strokeWidth={3}
//                   className="group-hover:text-red-600 group-hover:fill-red-600 transition-colors"
//                 />
//               </div>
//               <Link
//                 href="#"
//                 className="hover:text-sky-600 cursor-pointer transition-colors"
//               >
//                 پرفروش‌ترین‌ها
//               </Link>
//               <Link
//                 href="#"
//                 className="hover:text-sky-600 cursor-pointer transition-colors"
//               >
//                 تخفیف‌ها
//               </Link>
//             </div>
//           </div>
//         </div>
//       </nav>
//     </header>
//   );
// }
