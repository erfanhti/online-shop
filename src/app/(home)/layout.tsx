import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getCartCount } from "@/utils/getCartCount";
import { CartProvider } from "@/context/CartContext";
import { Suspense, ViewTransition } from "react";
import type { ReactNode } from "react";
import LayoutSkeleton from "@/components/skeletons/LayoutSkeleton";

interface HomeLayoutProps {
  children: ReactNode;
}

interface CartShellProps {
  children: ReactNode;
  cartCount: number;
  header: ReactNode;
}

export default function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense
        fallback={
          <CartShell cartCount={0} header={<LayoutSkeleton variant="store" />}>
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

function CartShell({ children, cartCount, header }: CartShellProps) {
  return (
    <CartProvider cartData={cartCount}>
      {header}
      <ViewTransition>
        <main className="grow">{children}</main>
      </ViewTransition>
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
