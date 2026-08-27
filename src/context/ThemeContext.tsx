"use client";

import { createContext, Suspense, type ReactNode } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

interface ThemeContextType {
  theme: string | undefined;
  toggleTheme: () => void;
}

interface ThemeProps {
  children: ReactNode;
}

export const ThemeContext = createContext<ThemeContextType | null>(null);

function ThemeContextBridge({ children }: ThemeProps) {
  const { setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme: resolvedTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeProvider({ children }: ThemeProps) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      <Suspense fallback={null}>
        <ThemeContextBridge>{children}</ThemeContextBridge>
      </Suspense>
    </NextThemesProvider>
  );
}
