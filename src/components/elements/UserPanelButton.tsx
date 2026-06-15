//@ts-nocheck
"use client";

import Link from "next/link";
import { ChevronDown, LogOut, User, Shield } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";

export default function UserPanelButton({ session }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!session) {
    return (
      <Link
        href="/signin"
        className="flex items-center gap-2 px-4 py-2.5 rounded-lg glass glass-interactive text-slate-900 dark:text-slate-100 font-medium text-sm hover:shadow-glow-primary"
      >
        <User size={18} strokeWidth={1.5} />
        <span className="hidden sm:inline">ورود</span>
      </Link>
    );
  }

  return (
    <div className="relative z-50 flex justify-center" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg glass glass-interactive text-slate-900 dark:text-slate-100 font-medium transition-all duration-300 focus:outline-none cursor-pointer"
      >
        <User size={18} strokeWidth={1.5} />
        <ChevronDown
          size={16}
          strokeWidth={2}
          className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* منوی دراپ‌داون */}
      {isOpen && (
        <div
          className="absolute mt-2 w-40 top-full rounded-lg backdrop-blur-glass bg-white/70 dark:bg-slate-800/60 border border-white/20 dark:border-white/10 shadow-glass-lg flex flex-col divide-y divide-white/20 dark:divide-white/10 overflow-hidden animate-glass-scale-in z-50"
          dir="rtl"
        >
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/panel"
              className="px-4 py-3 flex items-center gap-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <Shield size={16} />
              <span>پنل ادمین</span>
            </Link>
          )}
          <Link
            href="/dashboard"
            className="px-4 py-3 flex items-center gap-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <User size={16} />
            <span>پنل کاربری</span>
          </Link>
          <button
            className="px-4 py-3 flex items-center justify-center gap-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors cursor-pointer w-full font-medium"
            onClick={() => signOut()}
          >
            <span>خروج</span>
            <LogOut size={16} className="scale-x-[-1]" />
          </button>
        </div>
      )}
    </div>
  );
}
