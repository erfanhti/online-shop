//@ts-nocheck
"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/actions/wishlistActions";
import toast from "react-hot-toast";

export default function AddToWishlistButton({
  productId,
  userId,
  initialIsFavorite,
}) {
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    if (!userId) {
      return toast.error("لطفا ابتدا وارد شوید");
    }

    // تغییر آنی استیت در فرانت‌اند برای بهبود UX
    setIsFavorite((prev) => !prev);

    startTransition(async () => {
      const result = await toggleWishlist(productId, userId);

      if (result.success) {
        setIsFavorite(result.isFavorite);
        toast.success(result.message);
      } else {
        // بازگرداندن استیت به حالت قبل در صورت بروز خطا در سرور
        setIsFavorite((prev) => !prev);
        toast.error(result.message);
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`p-3 rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 font-medium w-full md:w-auto cursor-pointer ${
        isFavorite
          ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400"
          : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
      }`}
    >
      <Heart
        className={`w-5 h-5 transition-transform active:scale-75 ${
          isFavorite ? "fill-red-600 dark:fill-red-400" : ""
        }`}
      />
      <span>{isFavorite ? "اضافه شده !" : "افزودن به علاقه‌مندی‌ها"}</span>
    </button>
  );
}
