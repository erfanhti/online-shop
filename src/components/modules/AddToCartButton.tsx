//@ts-nocheck
//addToCartButton
"use client";

import { use, useOptimistic, useTransition } from "react";
import { addToCart } from "@/actions/addToCart";
import { CartContext } from "@/context/CartContext";
import toast from "react-hot-toast";
import { Loader2, ShoppingCart } from "lucide-react";

function AddToCartButton({ productId, setIsInCart, stock }) {
  const [isPending, startTransition] = useTransition();

  const { addOptimisticCount, setCartCount, isLoggedIn } = use(CartContext);

  const addHandler = async () => {
    if (!isLoggedIn) {
      toast.error("لطفا ابتدا وارد شوید");
      return;
    }
    addOptimisticCount();

    startTransition(async () => {
      try {
        const result = await addToCart(productId);
        if (!result.success) {
          setCartCount((prev) => prev - 1);
          toast.error("خطا در افزودن");
        }
        if (result.success) {
          setIsInCart(true);
          toast.success(result.message);
        }
      } catch (error) {
        setCartCount((prev) => prev - 1);
        toast.error("خطا در افزودن محصول به سبد خرید");
        console.log("خطا در افزودن محصول به سبد خرید", error);
      }
    });
  };
  return (
    <>
      {stock === 0 ? (
        <button
          className="w-full bg-gray-100 dark:bg-gray-700 text-gray-400 py-3.5 px-4 rounded-xl font-bold transition-all duration-300
        flex items-center justify-center gap-2 overflow-hidden"
        >
          محصول ناموجود است
        </button>
      ) : (
        <button
          onClick={addHandler}
          disabled={isPending}
          className={`
        w-full py-3.5 px-4 rounded-xl font-bold transition-all duration-300
        flex items-center justify-center gap-2 overflow-hidden cursor-pointer
        ${
          isPending
            ? "bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
            : "bg-sky-600 hover:bg-sky-700 text-white shadow-md  dark:shadow-none active:scale-95"
        }
      `}
        >
          {isPending ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ShoppingCart size={20} />
          )}

          <span className="text-sm">
            {isPending ? "در حال پردازش..." : "افزودن به سبد خرید"}
          </span>
        </button>
      )}
    </>
  );
}

export default AddToCartButton;
