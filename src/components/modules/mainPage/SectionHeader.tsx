import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  href?: string;
  iconColor: string;
}

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  href,
  iconColor,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-xl ${iconColor} shrink-0`}>
          <Icon className="w-5 h-5 text-white" strokeWidth={2} />
        </div>
        <div>
          <h2 className="text-lg md:text-xl font-black text-gray-900 dark:text-white leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-sm font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap"
        >
          مشاهده همه
          <ChevronLeft className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

export default SectionHeader;
