"use client";

import type { Session } from "next-auth";
import React, { createContext, useState, useEffect, ReactNode } from "react";

interface CartInfo {
  cartCount: number;
  session: Session | null;
  success?: boolean;
}

interface CartContextType {
  cartCount: number;
  addOptimisticCount: () => void;
  decreaseOptimisticCount: () => void;
  setCartCount: React.Dispatch<React.SetStateAction<number>>;
  isLoggedIn: boolean;
}

interface CartProviderProps {
  children: ReactNode;
  cartInfo?: CartInfo;
}

export const CartContext = createContext<CartContextType>({
  cartCount: 0,
  addOptimisticCount: () => {},
  decreaseOptimisticCount: () => {},
  setCartCount: () => {},
  isLoggedIn: false,
});

export const CartProvider = ({ children, cartInfo }: CartProviderProps) => {
  const isLoggedIn = !!cartInfo?.session;
  const initialCount = cartInfo?.cartCount ?? 0;

  const [cartCount, setCartCount] = useState<number>(initialCount);

  useEffect(() => {
    setCartCount(initialCount);
  }, [initialCount]);

  const addOptimisticCount = () => setCartCount((prev) => prev + 1);
  const decreaseOptimisticCount = () =>
    setCartCount((prev) => Math.max(0, prev - 1));

  return (
    <CartContext.Provider
      value={{
        cartCount,
        addOptimisticCount,
        decreaseOptimisticCount,
        setCartCount,
        isLoggedIn,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
