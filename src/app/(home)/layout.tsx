//@ts-nocheck
import ShopLayout from "@/components/layout/ShopLayout";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BottomNavigation from "@/components/layout/BottomNavigation";
import { getCartCount } from "@/utils/getCartCount";
import { CartProvider } from "@/context/CartContext";
import ErrorPage from "@/components/templates/ErrorPage";

export const dynamic = "force-dynamic";

async function HomeLayout({ children }) {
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
        <main className="container grow mx-auto p-4">{children}</main>
        <Footer />
        <BottomNavigation />
      </CartProvider>
    </div>
  );
}

export default HomeLayout;
