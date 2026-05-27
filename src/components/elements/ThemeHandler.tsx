//@ts-nocheck
"use client";

import { ThemeContext } from "@/context/ThemeContext";
import { CircleQuestionMark, Moon, Sun } from "lucide-react";
import { use, useEffect, useState } from "react";
import { MdLightMode, MdDarkMode } from "react-icons/md";

function ThemeHandler() {
  const [mount, setMount] = useState(false);
  const { theme, toggleTheme } = use(ThemeContext);

  useEffect(() => {
    setMount(true);
  }, []);

  if (!mount) {
    return (
      <div className="p-3 flex items-center justify-center rounded-2xl text-sky-600 dark:text-sky-400 shadow-sm bg-sky-50 dark:bg-sky-950/30 cursor-not-allowed">
        <CircleQuestionMark />
      </div>
    );
  }
  return (
    <div
      className={`p-3 flex items-center justify-center rounded-2xl cursor-pointer transition-all duration-200 ease-in-out transform active:scale-95 text-sky-600 dark:text-sky-400 hover:text-white hover:bg-sky-600 shadow-sm hover:shadow-sky-200 dark:hover:shadow-none
         ${theme === "dark" ? " bg-sky-950/30" : " bg-sky-50"}`}
      onClick={toggleTheme}
    >
      <div className="flex items-center justify-center text-2xl">
        {theme === "dark" ? (
          <Sun strokeWidth={1.5} className=" transition-colors" />
        ) : (
          <Moon strokeWidth={1.5} className=" transition-colors" />
        )}
      </div>
    </div>
  );
}

export default ThemeHandler;
