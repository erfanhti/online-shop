//@ts-nocheck
"use client";

import { createContext } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

export const ThemeContext = createContext(null);

// این کامپوننت داخلی، وظیفه متصل کردن هوک next-themes به کانتکست شما را دارد
function ThemeContextBridge({ children }) {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme: resolvedTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeProvider({ children }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeContextBridge>{children}</ThemeContextBridge>
    </NextThemesProvider>
  );
}
