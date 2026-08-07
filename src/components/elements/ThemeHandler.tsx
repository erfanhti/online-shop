"use client";

import { ThemeContext } from "@/context/ThemeContext";
import { CircleQuestionMark, Moon, Sun } from "lucide-react";
import  { use, useEffect, useState } from "react";

function ThemeHandler() {
  const [mount, setMount] = useState(false);
  const context = use(ThemeContext);

  if (!context) {
    throw new Error("ThemeContext is missing.");
  }

  const { theme, toggleTheme } = context;

  useEffect(() => {
    setMount(true);
  }, []);

  if (!mount) {
    return (
      <div className="p-2.5 flex items-center justify-center rounded-2xl text-sky-600 dark:text-sky-400 shadow-md bg-sky-50 dark:bg-sky-950/60 cursor-not-allowed">
        <CircleQuestionMark />
      </div>
    );
  }
  return (
    <div
      className={`p-2.5 flex items-center justify-center rounded-2xl cursor-pointer transition transform active:scale-95 text-sky-600 dark:text-sky-400 hover:text-white hover:bg-sky-600 shadow-md 
         ${theme === "dark" ? " bg-sky-950/60" : " bg-sky-50"}`}
      onClick={toggleTheme}
    >
      <div className="flex items-center justify-center text-2xl">
        {theme === "dark" ? (
          <Sun strokeWidth={1.5} className="transition-colors" />
        ) : (
          <Moon strokeWidth={1.5} className="transition-colors" />
        )}
      </div>
    </div>
  );
}

export default ThemeHandler;
