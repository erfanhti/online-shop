//@ts-nocheck
"use client";

import { use, useOptimistic, useTransition } from "react";
import { addToCart } from "@/actions/addToCart";
import { CartContext } from "@/context/CartContext";
import toast from "react-hot-toast";
import { Loader2, ShoppingCart } from "lucide-react";
import GlassButton from "@/components/primitives/GlassButton";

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
        toast.error("خطا در افزودن محصول به سبد خرید");
        console.log("خطا در افزودن محصول به سبد خرید", error);
      }
    });
  };

  return (
    <>
      {stock === 0 ? (
        <button
          disabled
          className="w-full btn-glass bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed"
        >
          محصول ناموجود است
        </button>
      ) : (
        <GlassButton
          onClick={addHandler}
          disabled={isPending}
          variant={isPending ? "secondary" : "primary"}
          size="lg"
          fullWidth
          isLoading={isPending}
          icon={isPending ? undefined : <ShoppingCart size={18} />}
          iconPosition="left"
        >
          {isPending ? "در حال پردازش..." : "افزودن به سبد خرید"}
        </GlassButton>
      )}
    </>
  );
}

export default AddToCartButton;
