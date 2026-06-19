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
    <>
      <Link
        href="/cart"
        className="relative p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition-all duration-300 group shadow-md"
      >
        <ShoppingCart
          strokeWidth={1.5}
          className="transition-colors"
        />

        {cartCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-fit h-fit py-0.5 px-2  flex items-center justify-center bg-amber-600 text-white dark:text-gray-100 text-sm rounded-full dark:border-gray-950 shadow-sm animate-bounce">
            {sp(cartCount)}
          </span>
        )}
      </Link>
    </>
  );
}

export default CartIcon;
