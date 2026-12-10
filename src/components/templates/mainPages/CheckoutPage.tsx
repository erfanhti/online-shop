"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { e2p, sp } from "@/utils/replaceNumbers";
import { createOrder, type CreateOrderResult } from "@/actions/orderActions";
import { validateCoupon } from "@/actions/couponActions";
import toast from "react-hot-toast";
import { useActionToast } from "@/hooks/useActionToast";
import { getProductPricing } from "@/utils/productPricing";
import DiscountCountdown from "@/components/modules/mainPage/DiscountCountdown";
import {
  MapPin,
  Truck,
  CreditCard,
  ClipboardList,
  Star,
  Plus,
  Wallet as WalletIcon,
} from "lucide-react";
import type { IShippingMethod } from "@/models/ShippingMethod";
import type { IShippingAddress } from "@/models/Order";
import type { IProduct } from "@/models/Product";

interface CheckoutCartItem {
  _id: string;
  productId:
    | (Omit<IProduct, "discountEndsAt"> & {
        discountEndsAt?: Date | string | null;
      })
    | null;
  quantity: number;
}

interface CheckoutCart {
  _id: string;
  userId: string;
  items: CheckoutCartItem[];
}

interface CheckoutUser {
  addresses: IShippingAddress[];
}

interface Discount {
  type: "percentage" | "free_shipping";
  percent: number;
  code: string;
}

type PaymentMethod = "card" | "wallet";

interface CheckoutPageProps {
  cartData: CheckoutCart;
  userData: CheckoutUser | null;
  shippingMethods: IShippingMethod[];
  walletBalance: number;
  hasFailedPayment: boolean;
}

const initialState: CreateOrderResult = {
  message: "",
  success: false,
  errors: undefined,
  actionId: null,
};

export default function CheckoutPage({
  cartData,
  userData,
  shippingMethods: initialShippingMethods,
  walletBalance,
  hasFailedPayment,
}: CheckoutPageProps) {
  const router = useRouter();
  const items = (cartData.items ?? []).filter(
    (item): item is CheckoutCartItem & { productId: NonNullable<CheckoutCartItem["productId"]> } =>
      item.productId !== null,
  );
  const [pricingNow, setPricingNow] = useState(Date.now());

  useEffect(() => {
    const endTimes = items
      .map((item) => item.productId.discountEndsAt)
      .filter((value): value is Date | string => Boolean(value))
      .map((value) => new Date(value).getTime())
      .filter((end) => end > Date.now());
    if (endTimes.length === 0) return;
    const timer = window.setTimeout(
      () => setPricingNow(Date.now()),
      Math.min(...endTimes) - Date.now() + 50,
    );
    return () => window.clearTimeout(timer);
  }, [cartData._id, pricingNow]);
  const initialValue = initialShippingMethods?.[0].value ?? "";

  // States
  const [shippingMethod, setShippingMethod] = useState(initialValue);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [checkoutKey] = useState(() => crypto.randomUUID());

  const [isDiscountPending, startTransition] = useTransition();

  // Actions
  const createOrderWithData = createOrder.bind(null, selectedAddressId);
  const [state, formAction, isPending] = useActionState<
    CreateOrderResult,
    FormData
  >(createOrderWithData, initialState);

  useActionToast(state);

  // Derived States (محاسبات)
  const selectedShippingOption = initialShippingMethods?.find(
    (m) => m.value === shippingMethod,
  );
  const shippingCost =
    discount?.type === "free_shipping" ? 0 : selectedShippingOption?.price || 0;

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalProductsPrice = items.reduce(
    (total, item) =>
      total +
      getProductPricing(item.productId, pricingNow).finalPrice * item.quantity,
    0,
  );

  const discountAmount =
    discount?.type === "percentage"
      ? Math.round((totalProductsPrice * discount.percent) / 100)
      : 0;

  const finalPayableAmount = totalProductsPrice + shippingCost - discountAmount;

  const canPayWithWallet = walletBalance >= finalPayableAmount;

  const isSubmitting = isPending || isRedirecting;

  // Effects
  useEffect(() => {
    const defaultAddress = userData?.addresses?.find((i) => i.isDefault);
    if (defaultAddress && !selectedAddressId) {
      setSelectedAddressId(defaultAddress._id);
    }
  }, [userData?.addresses, selectedAddressId]);

  useEffect(() => {
    if (state.success === true) {
      setIsRedirecting(true);

      if (state.redirect && state.paymentUrl) {
        window.location.href = state.paymentUrl; // هدایت به درگاه
      } else {
        router.push(`/order/${state.orderId}?orderNum=${state.orderNumber}`); // پرداخت درب منزل
      }
    }
  }, [state, router]);

  // Handlers
  const handleApplyCoupon = () => {
    startTransition(async () => {
      if (!couponCode.trim()) return;
      const result = await validateCoupon(couponCode);
      if (result.valid === true && result.type && result.code) {
        setDiscount({
          type: result.type ?? "percentage",
          percent: result.percent ?? 0,
          code: result.code,
        });
        toast.success(
          result.type === "free_shipping"
            ? "کد ارسال رایگان اعمال شد"
            : `کد تخفیف ${e2p(result.percent ?? 0)}٪ اعمال شد`,
        );
      } else if (result.valid === false && result.message) {
        toast.error(result.message);
        setDiscount(null);
      }
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-4 container mx-auto">
      <div className="max-w-full mx-auto">
        <h1 className="text-3xl dark:text-gray-300 md:text-4xl font-bold mb-4 text-center">
          تکمیل سفارش
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* فرم اصلی ارسال سفارش */}
          <form
            action={formAction}
            id="checkout_form"
            className="lg:col-span-2"
          >
            <input type="hidden" name="checkoutKey" value={checkoutKey} />
            <fieldset
              disabled={isSubmitting}
              className={`${isSubmitting ? "opacity-60 pointer-events-none" : ""} lg:col-span-2 space-y-6`}
            >
              {/* آدرس تحویل */}
              <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg">
                <div className="flex justify-between items-baseline mb-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <MapPin className="text-sky-600 w-6 h-6" /> آدرس تحویل
                  </h2>
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard/address")}
                    className="flex items-center gap-2 px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition cursor-pointer"
                  >
                    افزودن آدرس جدید
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {!userData?.addresses?.length ? (
                    <div className="text-center py-6 font-bold italic text-gray-500">
                      <p>هنوز آدرسی ثبت نکرده‌اید</p>
                    </div>
                  ) : (
                    userData.addresses.map((address) => (
                      <label
                        key={address._id}
                        className={`relative flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition 
                        ${address._id === selectedAddressId ? "border-sky-600 bg-sky-50 dark:bg-gray-800" : "border-gray-300 dark:border-gray-700 hover:border-gray-400"} 
                        ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={address._id === selectedAddressId}
                          onChange={() => setSelectedAddressId(address._id)}
                          className="w-4 h-4 cursor-pointer"
                          disabled={isPending}
                        />
                        {address.isDefault && (
                          <span className="absolute left-2 top-2 flex items-center gap-1 text-xs text-amber-500 px-2 py-1 rounded-full">
                            پیش‌فرض <Star className="w-3 h-3 fill-amber-500" />
                          </span>
                        )}
                        <div className="flex-1 space-y-1">
                          <p className="font-bold">{address.title}</p>
                          <p className="text-sm text-gray-500">
                            {address.province}، {address.city}
                          </p>
                          <p className="text-sm text-gray-500">
                            {address.fullAddress}
                          </p>
                          <p className="text-sm text-gray-500">
                            {e2p(address.phoneNumber)}
                          </p>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {/* روش حمل‌ونقل */}
              <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Truck className="text-sky-600 w-6 h-6" /> روش حمل‌ونقل
                </h2>
                <div className="space-y-3">
                  {initialShippingMethods?.map((option) => (
                    <label
                      key={option.value}
                      className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition 
                      ${shippingMethod === option.value ? "border-sky-600 bg-sky-50 dark:bg-gray-800" : "border-gray-300 dark:border-gray-700 hover:border-gray-400"} 
                      ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <input
                        type="radio"
                        name="shippingMethod"
                        value={option.value}
                        checked={shippingMethod === option.value}
                        onChange={() => setShippingMethod(option.value)}
                        className="w-4 h-4 cursor-pointer"
                        disabled={isPending}
                      />
                      <div className="flex-1">
                        <p className="font-bold">{option.label}</p>
                        <p className="text-sm text-gray-500">
                          {e2p(option.time)}
                        </p>
                      </div>
                      <span className="font-bold text-sky-600 dark:text-gray-300">
                        {sp(option.price)} تومان
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* روش پرداخت */}
              <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <CreditCard className="text-sky-600 w-6 h-6" /> روش پرداخت
                </h2>
                <div className="space-y-3">
                  <label
                    className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition ${
                      paymentMethod === "card"
                        ? "border-sky-600 bg-sky-50 dark:bg-gray-800"
                        : "border-gray-300 dark:border-gray-700 hover:border-gray-400"
                    } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      className="w-4 h-4"
                      disabled={isPending}
                    />
                    <CreditCard className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                    <span className="font-bold flex-1">
                      درگاه پرداخت اینترنتی
                    </span>
                  </label>

                  <label
                    className={`flex items-center gap-4 p-4 border rounded-lg transition ${
                      !canPayWithWallet
                        ? "opacity-50 cursor-not-allowed border-gray-200 dark:border-gray-800"
                        : paymentMethod === "wallet"
                          ? "border-sky-600 bg-sky-50 dark:bg-gray-800 cursor-pointer"
                          : "border-gray-300 dark:border-gray-700 hover:border-gray-400 cursor-pointer"
                    } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="wallet"
                      checked={paymentMethod === "wallet"}
                      onChange={() => setPaymentMethod("wallet")}
                      className="w-4 h-4"
                      disabled={isPending || !canPayWithWallet}
                    />
                    <WalletIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                    <div className="flex-1">
                      <span className="font-bold block">پرداخت از کیف پول</span>
                      <span className="text-xs text-gray-500">
                        موجودی: {sp(walletBalance)} تومان
                        {!canPayWithWallet && " (موجودی کافی نیست)"}
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* کوپن و یادداشت */}
              <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg space-y-4">
                <div className="flex items-end justify-between gap-3">
                  <div className="w-full">
                    <label htmlFor="couponCode" className="block text-sm mb-1">
                      کد تخفیف (اختیاری)
                    </label>
                    <input
                      id="couponCode"
                      type="text"
                      name="couponCode"
                      placeholder="کد تخفیف"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isDiscountPending || !couponCode}
                    className="min-w-fit p-4 rounded-lg bg-sky-700 hover:bg-sky-600 text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDiscountPending ? "در حال بررسی..." : "اعمال کد تخفیف"}
                  </button>
                </div>

                <div className="w-full pt-4">
                  <label htmlFor="notes" className="block text-sm mb-1">
                    یادداشت سفارش (اختیاری)
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    placeholder="توضیحات بیشتر درباره سفارش..."
                    rows={3}
                    className="w-full"
                  />
                </div>
              </div>
            </fieldset>
          </form>

          {/* خلاصه سفارش */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg sticky top-36">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <ClipboardList className="text-sky-600 w-6 h-6" /> خلاصه سفارش
              </h2>
              <div className="space-y-3 border-b pb-4 mb-4 border-gray-300 dark:border-gray-700">
                <div className="flex justify-between">
                  <span>مجموع تعداد محصولات</span>
                  <span className="font-bold">{sp(totalItemsCount)} محصول</span>
                </div>
                <div className="flex justify-between">
                  <span>مجموع قیمت محصولات</span>
                  <span className="font-bold">
                    {sp(totalProductsPrice)} تومان
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>هزینه حمل‌ونقل</span>
                  <span className="font-bold">{sp(shippingCost)} تومان</span>
                </div>
                {discount && (
                  <div className="flex justify-between text-green-600">
                    <span>
                      {discount.type === "free_shipping"
                        ? "ارسال رایگان"
                        : `تخفیف (${sp(discount.percent)}٪)`}
                    </span>
                    <span className="font-bold">
                      {sp(discountAmount)} تومان
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between text-xl font-bold">
                <span>جمع کل</span>
                <span className="text-green-600">
                  {sp(finalPayableAmount)} تومان
                </span>
              </div>

              {hasFailedPayment && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
                  <p className="font-bold">شما یک پرداخت ناموفق داشته‌اید.</p>
                  <p className="mt-1">
                    برای پرداخت مجدد سفارش قبلی، به صفحه سفارشات پنل کاربری بروید.
                  </p>
                  <Link
                    href="/dashboard/orders"
                    className="mt-3 inline-flex rounded-lg bg-amber-700 px-4 py-2 font-medium text-white transition hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500"
                  >
                    مشاهده سفارشات و پرداخت مجدد
                  </Link>
                </div>
              )}

              <button
                type="submit"
                form="checkout_form"
                disabled={isSubmitting}
                className="w-full mt-6 bg-sky-700 text-white py-4 rounded-lg hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer font-bold text-lg"
              >
                {isPending
                  ? "درحال پردازش..."
                  : isRedirecting && paymentMethod === "card"
                    ? "درحال انتقال به درگاه..."
                    : "تأیید و پرداخت"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {isSubmitting && paymentMethod === "card" && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-xl px-8 py-6 flex flex-col items-center gap-4 shadow-xl">
            <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <p className="font-bold text-gray-700 dark:text-gray-300">
              در حال انتقال به درگاه پرداخت...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
