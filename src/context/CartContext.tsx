//@ts-nocheck
"use client";

import { createContext, useState, useEffect } from "react";

export const CartContext = createContext({
  cartCount: 0,
  addOptimisticCount: () => {},
  decreaseOptimisticCount: () => {},
  setCartCount: () => {},
  isLoggedIn: false,
});

export const CartProvider = ({ children, cartInfo }) => {
  const isLoggedIn = !!cartInfo?.session;
  const initialCount = cartInfo?.cartCount;

  const [cartCount, setCartCount] = useState(initialCount);

  useEffect(() => {
    setCartCount(initialCount);
  }, [initialCount]);

  const addOptimisticCount = () => setCartCount((prev) => prev + 1);
  const decreaseOptimisticCount = () => setCartCount((prev) => prev - 1);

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
