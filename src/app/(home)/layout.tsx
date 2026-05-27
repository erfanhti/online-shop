//@ts-nocheck
import ShopLayout from "@/components/layout/ShopLayout";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getCartCount } from "@/utils/getCartCount";
import { CartProvider } from "@/context/CartContext";

export const dynamic = "force-dynamic";

async function HomeLayout({ children }) {
  const cartInfo = await getCartCount();

  return (
    <div className="flex flex-col min-h-screen">
      <CartProvider cartInfo={cartInfo}>
        <Header />
        <main className="container grow mx-auto p-4">{children}</main>
        <Footer />
      </CartProvider>
    </div>
  );
}

export default HomeLayout;
