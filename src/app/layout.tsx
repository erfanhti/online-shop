import "./globals.css";
import vazir from "@/utils/fonts";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/context/ThemeContext";
import type { Metadata } from "next";
import { Providers } from "@/context/Providers";

export const metadata: Metadata = {
  title: "فروشگاه اینترنتی",
  description: "پروژه فروشگاه اینترنتی توسعه داده شده توسط nextjs",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className={`${vazir.className} antialiased dark:bg-gray-700!`}>
        <Providers>
          <Toaster />
          <ThemeProvider>{children}</ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
