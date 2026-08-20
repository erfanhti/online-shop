"use client";

import { useEffect, useState } from "react";

function useDarkMode(): [theme: string, toggleTheme: () => void] {
  const [theme, setTheme] = useState<string | null>(null);

  useEffect(() => {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;

    const storedTheme = localStorage.getItem("theme");

    // ۳. تعیین تم نهایی (اولویت با localStorage و بعد سیستم)
    const initialTheme = storedTheme || (prefersDark ? "dark" : "light");

    setTheme(initialTheme);

    // ۴. هماهنگ کردن کلاس HTML
    if (initialTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    // اگر هنوز تم لود نشده، کاری انجام نده
    if (!theme) return;

    const newTheme = theme === "dark" ? "light" : "dark";

    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);

    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // ۵. در اولین رندر که theme هنوز null است، یک مقدار پیش‌فرض برمی‌گردانیم
  return [theme || "light", toggleTheme];
}

export default useDarkMode;

