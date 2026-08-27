import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getCartCount } from "@/utils/getCartCount";
import { CartProvider } from "@/context/CartContext";
import type { ReactNode } from "react";

interface HomeLayoutProps {
  children: ReactNode;
}

async function HomeLayout({ children }: HomeLayoutProps) {
  const cartCount = await getCartCount();

  return (
    <div className="flex flex-col min-h-screen">
      <CartProvider cartData={cartCount}>
        <Header />
        <main className="grow">{children}</main>
      </CartProvider>
      <Footer />
    </div>
  );
}

export default HomeLayout;
