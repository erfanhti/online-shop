"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/actions/wishlistActions";
import toast from "react-hot-toast";

interface AddToWishlistButtonProps {
  productId: string;
  userId?: string;
  initialIsFavorite: boolean;
}

export default function AddToWishlistButton({
  productId,
  userId,
  initialIsFavorite,
}: AddToWishlistButtonProps) {
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    if (!userId) {
      toast.error("لطفا ابتدا وارد شوید");
      return;
    }

    const previousValue = isFavorite;

    // تغییر فوری ظاهر دکمه
    setIsFavorite(!previousValue);

    startTransition(async () => {
      try {
        const result = await toggleWishlist(productId, userId);

        // اگر عملیات موفق بود
        if (result.success) {
          setIsFavorite(result.isFavorite ?? false);
          toast.success(result.message);
          return;
        }

        // اگر عملیات ناموفق بود، برگردان به حالت قبل
        setIsFavorite(previousValue);
        toast.error(result.message);
      } catch {
        setIsFavorite(previousValue);
        toast.error("خطا در تغییر وضعیت علاقه مندی");
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`p-3 rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 font-medium w-fit md:w-auto cursor-pointer shadow-sm ${
        isFavorite
          ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400"
          : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-800"
      }`}
    >
      <Heart
        className={`w-5 h-5 transition-transform active:scale-75 ${
          isFavorite ? "fill-red-600 dark:fill-red-400" : ""
        }`}
      />
    </button>
  );
}
