"use client";

import InputError from "@/components/elements/InputError";
import { p2e } from "@/utils/replaceNumbers";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import transition from "react-element-popper/animations/transition";
import { Loader2, X } from "lucide-react";
import { type CouponActionState, editCoupon } from "@/actions/couponActions";
import type { ICoupon } from "@/models/Coupon";

interface EditCouponModalProps {
  coupons: ICoupon[];
}

const initialState: CouponActionState = { success: false, message: "" };

function EditCouponModal({ coupons }: EditCouponModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mounted, setMounted] = useState(false);
  const [date, setDate] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "free_shipping">(
    "percentage",
  );

  const [state, formAction, isPending] = useActionState<
    CouponActionState,
    FormData
  >(editCoupon, initialState);

  const couponId = searchParams.get("couponId");

  const coupon = coupons?.find((i) => i._id === couponId);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (coupon) setCouponType(coupon.type ?? "percentage");
  }, [coupon]);

  useEffect(() => {
    if (state.success === true && state.message) {
      toast.success(state.message, { duration: 1500 });
      closeModal();
    } else if (state.success === false && state.message) {
      toast.error(state.message, { duration: 2000 });
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("couponId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!couponId || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={closeModal}
      ></div>

      <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
        <button
          onClick={closeModal}
          disabled={isPending}
          className="absolute top-4 left-4 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer disabled:opacity-50"
        >
          <X size={20} />
        </button>
        <div className="flex items-center gap-3 mb-6">
          <span className="w-2 h-7 bg-sky-600 rounded-full"></span>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-300">
            ویرایش اطلاعات کد تخفیف
          </h3>
        </div>
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              کد تخفیف
            </label>
            <input
              type="text"
              name="code"
              defaultValue={coupon?.code}
              placeholder="مثلاً: SUMMER20"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />
            <InputError error={state?.errors?.code} />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              نوع کد تخفیف
            </label>
            <select
              name="type"
              value={couponType}
              onChange={(event) =>
                setCouponType(
                  event.target.value as "percentage" | "free_shipping",
                )
              }
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            >
              <option value="percentage">تخفیف درصدی</option>
              <option value="free_shipping">ارسال رایگان</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              درصد تخفیف
            </label>
            <input
              type="number"
              name="percent"
              defaultValue={coupon?.percent}
              min="1"
              max="100"
              disabled={couponType === "free_shipping"}
              placeholder="مثلاً: 20"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />
            <InputError error={state?.errors?.percent} />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              حداکثر استفاده (اختیاری)
            </label>
            <input
              type="number"
              name="maxUse"
              defaultValue={coupon?.maxUse ?? undefined}
              min="1"
              placeholder="بدون محدودیت"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />
            <InputError error={state?.errors?.maxUse} />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              تاریخ انقضا (اختیاری)
            </label>

            <DatePicker
              calendar={persian}
              locale={persian_fa}
              inputClass="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
              containerClassName="w-full"
              animations={[transition()]}
              onChange={(date) => {
                setDate(
                  p2e(date?.convert(gregorian).format("MM/DD/YYYY")) ?? "",
                );
              }}
            />
            <input type="hidden" name="expiresAt" value={date} />
            <input type="hidden" name="id" value={couponId} />
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-sky-700 hover:bg-sky-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition active:scale-95 cursor-pointer shadow-lg  dark:shadow-none"
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  در حال لغو...
                </>
              ) : (
                "ویرایش کد تخفیف "
              )}
            </button>
            <button
              onClick={closeModal}
              type="button"
              disabled={isPending}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-bold rounded-xl transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default EditCouponModal;
