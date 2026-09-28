"use client";

import { type CouponActionState, createCoupon, toggleCouponStatus } from "@/actions/couponActions";
import { useActionState, useState } from "react";
import { e2p, p2e } from "@/utils/replaceNumbers";
import toast from "react-hot-toast";
import InputError from "@/components/elements/InputError";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import DeleteButton from "@/components/elements/DeleteButton";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";
import transition from "react-element-popper/animations/transition";
import Pagination from "@/components/modules/Pagination";
import EditCouponModal from "@/components/modules/modals/EditCouponModal";
import { Power, SquarePen } from "lucide-react";
import type { ICoupon } from "@/models/Coupon";
import { useActionToast } from "@/hooks/useActionToast";

interface CouponsPageProps {
  coupons: ICoupon[];
  currentPage: number;
  totalPages: number;
  totalCoupons: number;
}

const initialState: CouponActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function CouponsPage({
  coupons: initialCoupons,
  totalPages = 1,
  currentPage = 1,
  totalCoupons = 0,
}: CouponsPageProps) {
  const [date, setDate] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "free_shipping">(
    "percentage",
  );
  const [state, formAction, isPending] = useActionState<
    CouponActionState,
    FormData
  >(createCoupon, initialState);
  const [isToggling, setIsToggling] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useActionToast(state);

  const deleteCouponHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const editCouponHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("couponId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const toggleCouponHandler = async (coupon: ICoupon) => {
    setIsToggling(coupon._id);
    const result = await toggleCouponStatus(coupon._id, !coupon.isActive);
    setIsToggling(null);
    if (result.success) {
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }
  };

  const isExpired = (c: ICoupon) =>
    c.expiresAt && new Date(c.expiresAt) < new Date();
  const isExhausted = (c: ICoupon) => c.maxUse && c.used >= c.maxUse;
  const isValid = (c: ICoupon) =>
    c.isActive && !isExpired(c) && !isExhausted(c);

  return (
    <div className="flex flex-col lg:flex-row gap-8 bg-gray-50 dark:bg-gray-700">
      {/* فرم ساخت کوپن */}
      <div className="w-full lg:w-1/3">
        <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-300 mb-6 flex items-center gap-2">
            <span className="w-2 h-7 bg-sky-500 rounded-full"></span>
            ایجاد کد تخفیف جدید
          </h2>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="code" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                کد تخفیف
              </label>
              <input
                type="text"
                name="code"
                id="code"
                placeholder="مثلاً: SUMMER20"
                className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
              />
              <InputError error={state?.errors?.code} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="type" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                نوع کد تخفیف
              </label>
              <select
                name="type"
                id="type"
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
              <label htmlFor="percent" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                درصد تخفیف
              </label>
              <input
                type="number"
                name="percent"
                id="percent"
                min="1"
                max="100"
                disabled={couponType === "free_shipping"}
                placeholder="مثلاً: 20"
                className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
              />
              <InputError error={state?.errors?.percent} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="maxUse" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                حداکثر استفاده (اختیاری)
              </label>
              <input
                type="number"
                name="maxUse"
                id="maxUse"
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
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-sky-700 hover:bg-sky-600 disabled:bg-gray-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
            >
              {isPending ? (
                <>
                  <span>در حال ذخیره‌سازی</span>
                  <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                </>
              ) : (
                "ثبت کد تخفیف"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* لیست کوپن‌ها */}
      <div className="w-full lg:w-2/3">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
            <div>
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-300 mb-1 flex items-center gap-2">
                <span className="w-2 h-7 bg-sky-500 rounded-full"></span>
                لیست کدهای تخفیف
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                مدیریت و حذف کدهای تخفیف موجود
              </p>
            </div>
            <span className="text-sm font-normal text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
              تعداد کل : {e2p(totalCoupons)}
            </span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {initialCoupons?.length < 1 ? (
              <div className="p-10 text-center">
                <p className="text-gray-400 dark:text-gray-300 italic">
                  هنوز هیچ کد تخفیفی ایجاد نشده است!
                </p>
              </div>
            ) : (
              initialCoupons?.map((coupon, index) => (
                <div
                  key={coupon._id}
                  className="flex items-center justify-between p-4 bg-transparent hover:bg-gray-100 dark:bg-transparent dark:hover:bg-gray-700/70 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-sky-50 dark:bg-gray-700 text-sky-600 dark:text-gray-300 rounded-lg flex items-center justify-center font-bold text-md">
                      {e2p(index + 1)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-gray-700 dark:text-gray-300 font-bold font-mono tracking-wider">
                          {coupon.code}
                        </p>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            isValid(coupon)
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                              : "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400"
                          }`}
                        >
                          {isValid(coupon)
                            ? "فعال"
                            : isExpired(coupon)
                              ? "منقضی"
                              : "تمام‌شده"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {coupon.type === "free_shipping"
                          ? "ارسال رایگان"
                          : `${e2p(coupon.percent)}٪ تخفیف`}
                        {coupon.maxUse
                          ? ` · حداکثر ${e2p(coupon.maxUse)} بار`
                          : ""}
                        {" · "}استفاده شده: {e2p(coupon.used)} بار
                        {coupon.expiresAt
                          ? ` · انقضا: ${new Date(coupon.expiresAt).toLocaleDateString("fa-IR")}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2 [&_button]:cursor-pointer">
                    <button
                      type="button"
                      onClick={() => toggleCouponHandler(coupon)}
                      disabled={isToggling === coupon._id}
                      className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${coupon.isActive ? "text-green-600 hover:bg-green-100 dark:hover:bg-green-700/60 dark:hover:text-green-300" : "text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-700/60 dark:hover:text-orange-300"}`}
                      title={coupon.isActive ? "غیرفعال کردن" : "فعال کردن"}
                    >
                      <Power size={21} />
                    </button>
                    <button
                      onClick={() => editCouponHandler(coupon._id)}
                      className="p-1.5 text-sky-600 dark:hover:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-700/60 rounded-lg transition-colors"
                      title="ویرایش"
                    >
                      <SquarePen size={22} />
                    </button>
                    <DeleteButton
                      onClick={() => deleteCouponHandler(coupon._id)}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {totalPages > 1 && (
          <Pagination totalPages={totalPages} currentPage={currentPage} />
        )}
      </div>

      <ConfirmModal actionType="coupon" />

      <EditCouponModal
        coupons={initialCoupons}
        key={searchParams.get("couponId")}
      />
    </div>
  );
}
