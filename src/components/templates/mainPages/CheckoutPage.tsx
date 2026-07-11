//@ts-nocheck
"use client";

import { useState, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { e2p, sp } from "@/utils/replaceNumbers";
import { createOrder } from "@/actions/orderActions";
import { validateCoupon } from "@/actions/couponActions";
import toast from "react-hot-toast";
import {
  MapPin,
  Truck,
  CreditCard,
  ClipboardList,
  Star,
  Plus,
} from "lucide-react";

export default function CheckoutPage({
  cartData,
  userData,
  shippingMethods: initialShippingMethods,
}) {
  const router = useRouter();
  const items = cartData?.items || [];
  const initialValue = initialShippingMethods?.[0]?.value || "";

  // States
  const [shippingMethod, setShippingMethod] = useState(initialValue);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(null);

  const [isDiscountPending, startTransition] = useTransition();

  // Actions
  const createOrderWithData = createOrder.bind(null, selectedAddressId);
  const [state, formAction, isPending] = useActionState(
    createOrderWithData,
    null,
  );

  // Derived States (محاسبات)
  const selectedShippingOption = initialShippingMethods?.find(
    (m) => m.value === shippingMethod,
  );
  const shippingCost = selectedShippingOption?.price || 0;

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalProductsPrice = items.reduce(
    (total, item) =>
      total +
      (item.productId.finalPrice || item.productId.price) * item.quantity,
    0,
  );

  const discountAmount = discount
    ? Math.round((totalProductsPrice * discount.percent) / 100)
    : 0;

  const finalPayableAmount = totalProductsPrice + shippingCost - discountAmount;

  // Effects
  useEffect(() => {
    const defaultAddress = userData?.addresses?.find((i) => i.isDefault);
    if (defaultAddress && !selectedAddressId) {
      setSelectedAddressId(defaultAddress._id);
    }
  }, [userData?.addresses, selectedAddressId]);

  useEffect(() => {
    if (state?.success) {
      if (state.redirect && state.paymentUrl) {
        window.location.href = state.paymentUrl; // هدایت به درگاه
      } else {
        router.push(`/order/${state.orderId}?orderNum=${state.orderNumber}`); // پرداخت درب منزل
      }
    } else if (state?.success === false) {
      toast.error(state.message || "خطایی رخ داد");
    }
  }, [state, router]);

  // Handlers
  const handleApplyCoupon = () => {
    startTransition(async () => {
      if (!couponCode.trim()) return;
      const result = await validateCoupon(couponCode);
      if (result.valid) {
        setDiscount({ percent: result.percent, code: result.code });
        toast.success(`کد تخفیف ${e2p(result.percent)}٪ اعمال شد`);
      } else {
        toast.error(result.message);
        setDiscount(null);
      }
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-4">
      <div className="max-w-full mx-auto">
        <h1 className="text-3xl dark:text-gray-300 md:text-4xl font-bold mb-8 text-center">
          تکمیل سفارش
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* فرم اصلی ارسال سفارش */}
          <form
            action={formAction}
            id="checkout_form"
            className="lg:col-span-2 space-y-6"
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
                  className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition border-sky-600 bg-sky-50 dark:bg-gray-800 dark:border-gray-700 ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    defaultChecked
                    className="w-4 h-4"
                    disabled={isPending}
                  />
                  <CreditCard className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                  <span className="font-bold">درگاه پرداخت اینترنتی</span>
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
                    className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 focus:ring-1 focus:ring-sky-600 outline-none transition-all dark:bg-gray-800"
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
                  className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 focus:ring-1 focus:ring-sky-600 outline-none transition-all dark:bg-gray-800"
                />
              </div>
            </div>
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
                    <span>تخفیف ({sp(discount.percent)}٪)</span>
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

              <button
                type="submit"
                form="checkout_form"
                disabled={isPending}
                className="w-full mt-6 bg-sky-700 text-white py-4 rounded-lg hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer font-bold text-lg"
              >
                {isPending ? "درحال پردازش..." : "تأیید و پرداخت"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// //@ts-nocheck

// "use client";

// import { useState, useEffect, useActionState, useTransition } from "react";
// import { useRouter } from "next/navigation";
// import { e2p, sp } from "@/utils/replaceNumbers";
// import { createOrder } from "@/actions/orderActions";
// import { validateCoupon } from "@/actions/couponActions";
// import toast from "react-hot-toast";
// import {
//   MapPin,
//   Truck,
//   CreditCard,
//   ClipboardList,
//   Building,
//   Home,
//   Star,
//   Plus,
// } from "lucide-react";

// export default function CheckoutPage({
//   cartData,
//   userData,
//   shippingMethods: initialShippingMethods,
// }) {
//   const items = cartData?.items || [];

//   const router = useRouter();
//   const [shippingMethod, setShippingMethod] = useState(
//     initialShippingMethods?.[0]?.value || "",
//   );
//   const [selectedAddressId, setSelectedAddressId] = useState("");
//   const [couponCode, setCouponCode] = useState("");
//   const [discount, setDiscount] = useState(null);
//   const [isDiscountPending, startTransition] = useTransition();

//   const createOrderWithData = createOrder.bind(null, selectedAddressId);
//   const [state, formAction, isPending] = useActionState(
//     createOrderWithData,
//     null,
//   );

//   const selectedShippingMethod = initialShippingMethods?.find(
//     (method) => method.value === shippingMethod,
//   );

//   useEffect(() => {
//     const defaultAddress = userData?.addresses?.find(
//       (i) => i.isDefault === true,
//     );

//     if (defaultAddress) setSelectedAddressId(defaultAddress._id);
//   }, []);

//   useEffect(() => {
//     if (state?.success) {
//       if (state.redirect && state.paymentUrl) {
//         // هدایت به درگاه پرداخت
//         window.location.href = state.paymentUrl;
//       } else {
//         // پرداخت درب منزل
//         router.push(`/order/${state.orderId}?orderNum=${state.orderNumber}`);
//       }
//     } else if (state?.success === false) {
//       toast.error(state.message || "خطایی رخ داد");
//     }
//   }, [state, router]);

//   const totalPrice = items.reduce(
//     (total, item) =>
//       total +
//       (item.productId.finalPrice || item.productId.price) * item.quantity,
//     0,
//   );

//   const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

//   const discountAmount = discount
//     ? Math.round((totalPrice * discount.percent) / 100)
//     : 0;

//   const handleApplyCoupon = () => {
//     startTransition(async () => {
//       if (!couponCode.trim()) return;
//       const result = await validateCoupon(couponCode);
//       if (result.valid) {
//         setDiscount({ percent: result.percent, code: result.code });
//         toast.success(`کد تخفیف ${e2p(result.percent)}٪ اعمال شد`);
//       } else {
//         toast.error(result.message);
//         setDiscount(null);
//       }
//     });
//   };
//   return (
//     <div className="min-h-screen p-4 md:p-4">
//       <div className="max-w-full mx-auto">
//         <h1 className="text-3xl dark:text-gray-300 md:text-4xl font-bold mb-8 text-center">
//           تکمیل سفارش
//         </h1>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* فرم اصلی ارسال سفارش */}
//           <form
//             action={formAction}
//             id="checkout_form"
//             className="lg:col-span-2 space-y-6"
//           >
//             {/* آدرس تحویل */}
//             <div className="bg-white dark:bg-gray-900 dark:text-gray-300! p-6 rounded-2xl shadow-lg">
//               <div className="flex justify-between items-baseline">
//                 <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
//                   <MapPin className="text-sky-600 w-6 h-6" /> آدرس تحویل
//                 </h2>
//                 <button
//                   type="button"
//                   onClick={() => router.push("/dashboard/address")}
//                   className="flex items-center gap-2 px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition cursor-pointer"
//                 >
//                   افزودن آدرس جدید
//                   <Plus className="w-4 h-4" />
//                 </button>
//               </div>
//               <div className="space-y-3">
//                 {!userData?.addresses || userData?.addresses?.length === 0 ? (
//                   <div className="text-center py-6 font-bold italic text-gray-500">
//                     <p>هنوز آدرسی ثبت نکرده‌اید</p>
//                   </div>
//                 ) : (
//                   (userData?.addresses ?? []).map((address) => (
//                     <label
//                       key={address._id}
//                       className={`relative flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition ${
//                         address._id === selectedAddressId
//                           ? "border-sky-600 bg-sky-50 dark:bg-gray-800"
//                           : "border-gray-300 dark:border-gray-700 hover:border-gray-400"
//                       } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
//                     >
//                       <input
//                         type="radio"
//                         name="address"
//                         checked={address._id === selectedAddressId}
//                         onChange={() => setSelectedAddressId(address._id)}
//                         className="w-4 h-4 cursor-pointer"
//                         disabled={isPending}
//                       />
//                       {address.isDefault && (
//                         <span className="absolute left-2 top-2 flex items-center gap-1 text-xs text-amber-500 px-2 py-1 rounded-full">
//                           پیش‌فرض
//                           <Star className="w-3 h-3 fill-amber-500" />
//                         </span>
//                       )}
//                       <div className="flex-1 space-y-1">
//                         <p className="font-bold">{address.title}</p>
//                         <div className="flex items-center gap-2">
//                           <p className="text-sm text-gray-500">
//                             {address.province}
//                           </p>
//                           <p className="text-sm text-gray-500">
//                             {address.city}
//                           </p>
//                         </div>
//                         <p className="text-sm text-gray-500">
//                           {address.fullAddress}
//                         </p>
//                         <p className="text-sm text-gray-500">
//                           {e2p(address.phoneNumber)}
//                         </p>
//                       </div>
//                     </label>
//                   ))
//                 )}
//               </div>
//             </div>

//             {/* روش حمل‌ونقل */}
//             <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg">
//               <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
//                 <Truck className="text-sky-600 w-6 h-6" /> روش حمل‌ونقل
//               </h2>

//               <div className="space-y-3">
//                 {initialShippingMethods?.map((option) => (
//                   <label
//                     key={option.value}
//                     className={`flex items-center gap-4 p-2 border rounded-lg cursor-pointer transition ${
//                       shippingMethod === option.value
//                         ? "border-sky-600 bg-sky-50 dark:bg-gray-800"
//                         : "border-gray-300 dark:border-gray-700 hover:border-gray-400"
//                     } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
//                   >
//                     <input
//                       type="radio"
//                       name="shippingMethod"
//                       value={option.value}
//                       checked={shippingMethod === option.value}
//                       onChange={() => setShippingMethod(option.value)}
//                       className="w-4 h-4 cursor-pointer"
//                       disabled={isPending}
//                     />
//                     <div className="flex-1">
//                       <p className="font-bold">{option.label}</p>
//                       <p className="text-sm text-gray-500">
//                         {e2p(option.time)}
//                       </p>
//                     </div>
//                     <span className="font-bold text-sky-600 dark:text-gray-300">
//                       {sp(option.price)} تومان
//                     </span>
//                   </label>
//                 ))}
//               </div>
//             </div>
//             {/* روش پرداخت */}
//             <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg">
//               <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
//                 <CreditCard className="text-sky-600 w-6 h-6" /> روش پرداخت
//               </h2>

//               <div className="space-y-3">
//                 {[
//                   {
//                     value: "card",
//                     label: "درگاه پرداخت اینترنتی",
//                     icon: <CreditCard className="w-6 h-6 text-gray-600" />,
//                   },
//                 ].map((option) => (
//                   <label
//                     key={option.value}
//                     className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition border-gray-300 dark:border-gray-700 hover:border-gray-400 has-checked:border-sky-600 has-checked:bg-sky-50 dark:has-checked:bg-gray-800 ${
//                       isPending ? "opacity-50 cursor-not-allowed" : ""
//                     }`}
//                   >
//                     <input
//                       type="radio"
//                       name="paymentMethod"
//                       value={option.value}
//                       defaultChecked={option.value === "card"}
//                       className="w-4 h-4"
//                       disabled={isPending}
//                     />
//                     {option.icon}
//                     <span className="font-bold">{option.label}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>

//             {/* کوپن و یادداشت */}
//             <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg space-y-4">
//               <div className="flex items-end justify-between gap-3 ">
//                 <TextInput
//                   type="text"
//                   name="couponCode"
//                   label="کد تخفیف (اختیاری)"
//                   placeholder="کد تخفیف"
//                   state={state}
//                   required={false}
//                   value={couponCode}
//                   setValue={setCouponCode}
//                 />
//                 <button
//                   type="button"
//                   onClick={handleApplyCoupon}
//                   disabled={isDiscountPending}
//                   className="min-w-fit p-4 rounded-lg bg-sky-700 hover:bg-sky-600 text-white transition cursor-pointer disabled:opacity-50"
//                 >
//                   {isDiscountPending ? "در حال بررسی..." : "اعمال کد تخفیف"}
//                 </button>
//               </div>

//               <div>
//                 <TextInput
//                   label={"یادداشت سفارش (اختیاری)"}
//                   type="textarea"
//                   name="notes"
//                   placeholder="توضیحات بیشتر درباره سفارش..."
//                   state={state}
//                   required={false}
//                 />
//               </div>
//             </div>
//           </form>

//           {/* خلاصه سفارش */}
//           <div className="lg:col-span-1">
//             <div className="bg-white dark:bg-gray-900 dark:text-gray-300 p-6 rounded-2xl shadow-lg sticky top-36">
//               <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
//                 <ClipboardList className="text-sky-600 w-6 h-6" /> خلاصه سفارش
//               </h2>
//               <div className="space-y-3 border-b pb-4 mb-4 border-gray-300 dark:border-gray-700">
//                 <div className="flex justify-between">
//                   <span>مجموع تعداد محصولات</span>
//                   <span className="font-bold">{`${sp(totalItemsCount)} محصول`}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>مجموع قیمت محصولات</span>
//                   <span className="font-bold">{`${sp(totalPrice)} تومان`}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>هزینه حمل‌ونقل</span>
//                   <span className="font-bold">
//                     {`${sp(selectedShippingMethod?.price || 0)} تومان`}
//                   </span>
//                 </div>
//                 {discount && (
//                   <div className="flex justify-between text-green-600">
//                     <span>تخفیف ({sp(discount.percent)}٪)</span>
//                     <span className="font-bold">
//                       {sp(discountAmount)} تومان
//                     </span>
//                   </div>
//                 )}
//               </div>

//               <div className="flex justify-between text-xl font-bold">
//                 <span>جمع کل</span>
//                 <span className="text-green-600">
//                   {sp(
//                     totalPrice +
//                       (selectedShippingMethod?.price || 0) -
//                       discountAmount,
//                   )}{" "}
//                   تومان
//                 </span>
//               </div>
//               <button
//                 type="submit"
//                 form="checkout_form"
//                 disabled={isPending}
//                 className="w-full mt-4 bg-sky-700 text-white py-4 rounded-lg hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
//               >
//                 {isPending ? "درحال پردازش..." : "تأیید و پرداخت "}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function TextInput({
//   type,
//   name,
//   placeholder,
//   colSpan,
//   state,
//   label,
//   required,
//   value,
//   setValue,
// }) {
//   const fieldError = state?.errors?.shippingAddress?.[name];

//   if (type === "textarea") {
//     return (
//       <div className={`flex flex-col gap-1`}>
//         <label htmlFor={name} className={`${fieldError && "text-red-400"}`}>
//           {fieldError ? fieldError?._errors[0] : label}
//         </label>
//         <textarea
//           id={name}
//           name={name}
//           placeholder={placeholder}
//           required={required}
//           className="w-full focus:ring-1 focus:ring-sky-600 outline-none transition-all"
//           rows={3}
//         ></textarea>
//       </div>
//     );
//   }

//   return (
//     <div className={`flex flex-col gap-1 col-span-${colSpan} w-full`}>
//       <label htmlFor={name} className={`${fieldError && "text-red-400"}`}>
//         {fieldError ? fieldError?._errors[0] : label}
//       </label>
//       <input
//         type={type}
//         id={name}
//         name={name}
//         placeholder={placeholder}
//         required={required}
//         value={value && value}
//         onChange={setValue && ((e) => setValue(e.target.value))}
//         className={
//           "focus:ring-1 focus:ring-sky-600 outline-none transition-all"
//         }
//       />
//     </div>
//   );
// }
