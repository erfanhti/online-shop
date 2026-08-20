import type { LucideIcon } from "lucide-react";
import {
  RotateCcw,
  Truck,
  HeadphonesIcon,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react";


interface TrustBadge {
  icon: LucideIcon;
  title: string;
  desc: string;
  color: string;
  bg: string;
}

const badges: TrustBadge[] = [
  {
    icon: ShieldCheck,
    title: "پرداخت امن",
    desc: "درگاه معتبر و مطمئن",
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-900/20",
  },
  {
    icon: RotateCcw,
    title: "۷ روز بازگشت",
    desc: "ضمانت بازگشت کالا",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-900/20",
  },
  {
    icon: Truck,
    title: "ارسال سریع",
    desc: "۱ تا ۳ روز کاری",
    color: "text-purple-500",

    bg: "bg-purple-50 dark:bg-purple-900/20",
  },
  {
    icon: HeadphonesIcon,
    title: "پشتیبانی ۲۴/۷",
    desc: "همیشه در کنار شما",
    color: "text-amber-500",
    bg: "bg-amber-50 dark:bg-amber-900/20",
  },
  {
    icon: BadgeCheck,
    title: "کالای اصل",
    desc: "تضمین سلامت فیزیکی",
    color: "text-sky-500",
    bg: "bg-sky-50 dark:bg-sky-900/20",
  },
];

export default function TrustBadges() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {badges.map((b) => (
        <div
          key={b.title}
          className={`flex flex-col items-center gap-2 p-3 rounded-xl ${b.bg} text-center`}
        >
          <b.icon size={22} className={`${b.color}`} />
          <div>
            <p className="text-xs font-bold text-gray-700 dark:text-gray-200">
              {b.title}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {b.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
