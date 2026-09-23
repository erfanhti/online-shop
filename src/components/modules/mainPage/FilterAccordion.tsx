"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface FilterAccordionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export default function FilterAccordion({
  title,
  children,
  defaultOpen = false,
}: FilterAccordionProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);

  return (
    <div className="border-b border-gray-100 dark:border-gray-700 last:border-0 pb-4 last:pb-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between py-2 cursor-pointer group"
      >
        <span className="text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
          {title}
        </span>

        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? "grid-rows-[1fr] opacity-100 mt-2"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  );
}
