//@ts-nocheck

//ReviewSection.tsx
"use client";

import { useState, useTransition, useOptimistic } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/actions/reviewActions";
import toast from "react-hot-toast";

export default function ReviewSection({
  productId,
  userId,
  initialReviews = [],
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [isPending, startTransition] = useTransition();

  // استفاده از useOptimistic برای اضافه کردن آنی نظر به لیست
  const [optimisticReviews, addOptimisticReview] = useOptimistic(
    initialReviews,
    (state, newReview) => [newReview, ...state],
  );

  const formAction = async (formData) => {
    if (!userId) {
      setHover(0);
      setRating(0);
      toast.error("لطفا ابتدا وارد شوید");
      return;
    }
    if (rating === 0) return toast.error("لطفاً یک امتیاز انتخاب کنید");

    const comment = formData.get("comment");

    // ایجاد یک شیء موقت برای نمایش فوری
    const tempReview = {
      _id: Math.random().toString(),
      user: { name: "شما" },
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    startTransition(async () => {
      addOptimisticReview(tempReview); // نمایش آنی در UI
      setRating(0);
      setHover(0);
      document.getElementById("review-form").reset();

      const result = await submitReview(productId, userId, rating, comment);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 mt-6">
      <h2 className="text-xl font-bold dark:text-white mb-6">
        امتیاز و دیدگاه کاربران
      </h2>

      {/* فرم ثبت نظر */}
      <form id="review-form" action={formAction} className="mb-10 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            امتیاز شما به این محصول:
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(rating)}
                className="focus:outline-none"
              >
                <Star
                  className={`w-8 h-8 transition-colors ${
                    star <= (hover || rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300 dark:text-gray-600"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="comment"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            دیدگاه شما (اختیاری):
          </label>
          <textarea
            name="comment"
            id="comment"
            rows="3"
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700! bg-gray-50 dark:bg-gray-800! px-4 py-3 text-gray-900 dark:text-white outline-none transition-all"
            placeholder="نظرتان را درباره این محصول بنویسید..."
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={isPending || rating === 0}
          className="bg-sky-600 hover:bg-sky-700 disabled:bg-gray-400 text-white font-bold p-3 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
        >
          {isPending ? (
            <>
              <span>در حال ارسال</span>
              <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
            </>
          ) : (
            "ثبت دیدگاه"
          )}
        </button>
      </form>

      {/* لیست نظرات */}
      <div className="space-y-6">
        {optimisticReviews.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
            هنوز دیدگاهی برای این محصول ثبت نشده است. اولین نفر باشید!
          </p>
        ) : (
          optimisticReviews.map((rev) => (
            <div
              key={rev._id}
              className="border-b border-gray-100 dark:border-gray-800 pb-6 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rev.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300 dark:text-gray-600"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium dark:text-white">
                  {rev.user.name || "کاربر ناشناس"}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(rev.createdAt).toLocaleDateString("fa-IR")}
                </span>
              </div>
              {rev.comment && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                  {rev.comment}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
