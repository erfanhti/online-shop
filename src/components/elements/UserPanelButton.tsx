//@ts-nocheck
"use client";

import Link from "next/link";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";

export default function UserPanelButton({ session }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // بستن منو در صورت کلیک در خارج از محدوده آن
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // اگر کاربر لاگین نکرده است، دکمه به لینک ورود تبدیل می‌شود
  if (!session) {
    return (
      <Link
        href="/signin"
        className="flex items-center gap-2 p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition-all duration-300 shadow-sm"
      >
        <User strokeWidth={1.5} />
        <span className="text-sm font-medium">ورود</span>
      </Link>
    );
  }

  return (
    <div className="relative z-50 flex justify-center" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition-all duration-300 group shadow-sm hover:shadow-sky-200 dark:hover:shadow-none focus:outline-none cursor-pointer"
      >
        <User strokeWidth={1.5} className="transition-colors" />

        <ChevronDown
          strokeWidth={1.5}
          className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* منوی دراپ‌داون */}
      {isOpen && (
        <div
          className="absolute mt-2 w-36 p-4 top-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl flex flex-col gap-3 text-center divide-y divide-gray-300 dark:divide-gray-700 animate-in fade-in zoom-in-95 duration-200"
          dir="rtl"
        >
          <Link
            href="/panel"
            className="pb-3 text-sm dark:text-gray-300 hover:text-sky-500 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            پنل کاربری
          </Link>
          <button
            className="flex items-center justify-center gap-1 text-sm text-red-500 hover:text-red-600 transition-colors cursor-pointer w-full"
            onClick={() => signOut()}
          >
            خروج
            <LogOut size={16} className="scale-x-[-1]" />
          </button>
        </div>
      )}
    </div>
  );
}

