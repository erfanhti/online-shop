"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";

interface CartContextType {
  cartCount: number;
  addOptimisticCount: () => void;
  decreaseOptimisticCount: () => void;
  setCartCount: React.Dispatch<React.SetStateAction<number>>;
}

interface CartProviderProps {
  children: ReactNode;
  cartData: number;
}

export const CartContext = createContext<CartContextType>({
  cartCount: 0,
  addOptimisticCount: () => {},
  decreaseOptimisticCount: () => {},
  setCartCount: () => {},
});

export const CartProvider = ({ children, cartData }: CartProviderProps) => {
  const initialCount = cartData ?? 0;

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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
