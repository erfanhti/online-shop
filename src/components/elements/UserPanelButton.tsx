"use client";

import Link from "next/link";
import { ChevronDown, LogOut, User, UserStar } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";

interface UserPanelButtonProps {
  session: Session | null;
}

export default function UserPanelButton({ session }: UserPanelButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        event.target instanceof Node &&
        !dropdownRef.current.contains(event.target)
      ) {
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
        className="flex items-center gap-2 p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition-all duration-300 shadow-md"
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
        className="flex items-center gap-1 p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition-all duration-300 group shadow-md  focus:outline-none cursor-pointer"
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
          className="absolute mt-2 w-36 p-4 top-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl flex flex-col gap-3 text-center divide-y divide-gray-200 dark:divide-gray-700 animate-in fade-in zoom-in-95 duration-200"
          dir="rtl"
        >
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/panel"
              className="flex items-center justify-center gap-1 text-sm pb-3 dark:text-gray-300 hover:text-sky-500 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <UserStar size={16} />
              پنل ادمین
            </Link>
          )}
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-1 text-sm pb-3 dark:text-gray-300 hover:text-sky-500 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <User size={16} />
            پنل کاربری
          </Link>
          <button
            className="flex items-center justify-center gap-1.5 text-sm text-red-500 hover:text-red-600 transition-colors cursor-pointer w-full"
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
