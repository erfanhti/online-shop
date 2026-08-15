import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getCartCount } from "@/utils/getCartCount";
import { CartProvider } from "@/context/CartContext";
import ErrorPage from "@/components/templates/ErrorPage";
import type { ReactNode } from "react";

interface HomeLayoutProps {
  children: ReactNode;
}

export const dynamic = "force-dynamic";

async function HomeLayout({ children }: HomeLayoutProps) {
  const cartInfo = await getCartCount();

  if (cartInfo.success === false) {
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <CartProvider cartInfo={cartInfo}>
        <Header />
        <main className="grow">{children}</main>
        <Footer />
      </CartProvider>
    </div>
  );
}

export default HomeLayout;
