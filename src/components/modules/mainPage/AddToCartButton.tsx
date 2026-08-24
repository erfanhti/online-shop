"use client";

import toast from "react-hot-toast";
import React, { use, useTransition } from "react";
import { addToCart } from "@/actions/cartActions";
import { CartContext } from "@/context/CartContext";
import { Loader2, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";

interface AddToCartButtonProps {
  productId: string;
  stock: number;
  setIsInCart: React.Dispatch<React.SetStateAction<boolean>>;
}

function AddToCartButton({
  productId,
  stock,
  setIsInCart,
}: AddToCartButtonProps) {
  const [isPending, startTransition] = useTransition();
  const { addOptimisticCount, setCartCount, isLoggedIn } = use(CartContext);
  
  const router = useRouter();

  const addHandler = async () => {
    if (!isLoggedIn) {
      toast.error("لطفا ابتدا وارد شوید");
      setTimeout(() => router.push("/signin", { scroll: false }), 1000);
      return;
    }

    addOptimisticCount();

    startTransition(async () => {
      try {
        const result = await addToCart(productId);

        if (result.success === true) {
          setIsInCart(true);
          toast.success(result.message);
        } else {
          setCartCount((prev) => prev - 1);
          toast.error(result.message || "خطا در افزودن");
        }
      } catch (error) {
        setCartCount((prev) => prev - 1);
        toast.error("خطا در افزودن محصول به سبد خرید");
      }
    });
  };

  return (
    <>
      {stock === 0 ? (
        <button className="w-full bg-gray-100 dark:bg-gray-700 text-gray-400 p-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden">
          محصول ناموجود است
        </button>
      ) : (
        <button
          onClick={addHandler}
          disabled={isPending}
          className={`
            w-full p-4 rounded-xl font-bold transition-all duration-300
            flex items-center justify-center gap-2 cursor-pointer
            ${
              isPending
                ? "bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                : "bg-sky-700 hover:bg-sky-600 text-white active:scale-95"
            }
          `}
        >
          {isPending ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ShoppingCart size={20} />
          )}
          <span>{isPending ? "در حال پردازش..." : "افزودن به سبد خرید"}</span>
        </button>
      )}
    </>
  );
}

export default AddToCartButton;
