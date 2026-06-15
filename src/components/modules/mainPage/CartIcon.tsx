//@ts-nocheck
"use client";
import { use } from "react";
import { CartContext } from "@/context/CartContext";
import { sp } from "@/utils/replaceNumbers";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";

function CartIcon() {
  const { cartCount } = use(CartContext);
  return (
    <Link
      href="/cart"
      className="relative p-2.5 rounded-lg glass glass-interactive text-slate-900 dark:text-slate-100 font-medium transition-all duration-300 hover:shadow-glow-primary"
      aria-label={`Shopping cart with ${cartCount} items`}
    >
      <ShoppingCart size={20} strokeWidth={1.5} className="transition-colors" />

      {cartCount > 0 && (
        <span className="absolute -top-2 -right-2 flex items-center justify-center w-6 h-6 bg-gradient-to-br from-primary-600 to-primary-700 text-white text-xs font-bold rounded-full shadow-lg shadow-primary-500/50 animate-glow-pulse">
          {sp(cartCount > 9 ? "9+" : cartCount)}
        </span>
      )}
    </Link>
  );
}

export default CartIcon;
