import Header from "@/components/layout/Header";
import HeaderClient from "@/components/layout/HeaderClient";
import Footer from "@/components/layout/Footer";
import { getCartCount } from "@/utils/getCartCount";
import { CartProvider } from "@/context/CartContext";
import { Suspense } from "react";
import type { ReactNode } from "react";

interface HomeLayoutProps {
  children: ReactNode;
}

interface CartShellProps {
  children: ReactNode;
  cartCount: number;
  header: ReactNode;
}

function CartShell({ children, cartCount, header }: CartShellProps) {
  return (
    <CartProvider cartData={cartCount}>
      {header}
      <main className="grow">{children}</main>
    </CartProvider>
  );
}

async function DynamicCartShell({ children }: { children: ReactNode }) {
  const cartCount = await getCartCount();
  return (
    <CartShell cartCount={cartCount} header={<Header />}>
      {children}
    </CartShell>
  );
}

function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense
        fallback={
          <CartShell cartCount={0} header={<HeaderClient session={null} />}>
            {children}
          </CartShell>
        }
      >
        <DynamicCartShell>{children}</DynamicCartShell>
      </Suspense>
      <Footer />
    </div>
  );
}

export default HomeLayout;
