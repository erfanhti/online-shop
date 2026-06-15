//@ts-nocheck
"use client";

import { ThemeContext } from "@/context/ThemeContext";
import { CircleQuestionMark, Moon, Sun } from "lucide-react";
import { use, useEffect, useState } from "react";

function ThemeHandler() {
  const [mount, setMount] = useState(false);
  const { theme, toggleTheme } = use(ThemeContext);

  useEffect(() => {
    setMount(true);
  }, []);

  if (!mount) {
    return (
      <button className="p-2.5 glass rounded-lg text-slate-400 dark:text-slate-500 cursor-not-allowed">
        <CircleQuestionMark size={20} />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 glass glass-interactive rounded-lg text-slate-900 dark:text-slate-100 hover:shadow-glow-primary transition-all duration-300 active:scale-95"
      aria-label="Toggle theme"
    >
      <div className="flex-center text-xl">
        {theme === "dark" ? (
          <Sun size={20} strokeWidth={1.5} className="transition-colors" />
        ) : (
          <Moon size={20} strokeWidth={1.5} className="transition-colors" />
        )}
      </div>
    </button>
  );
}

export default ThemeHandler;
