//@ts-nocheck
"use client";

import { createPortal } from "react-dom";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import { deleteProduct } from "@/actions/productActions";
import { deleteUser } from "@/actions/userActions";
import { deleteCategory } from "@/actions/categoryActions";
import toast from "react-hot-toast";
import { deleteCoupon } from "@/actions/couponActions";
import { deleteAddress } from "@/actions/profileActions";
import { deleteShippingMethod } from "@/actions/ShippingMethodActions";

const ConfirmModal = ({ actionType }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const deleteId = searchParams.get("deleteId");

  // اگر آیدی در URL نبود، مودال رندر نشود
  if (!deleteId) return null;

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("deleteId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleConfirm = () => {
    startTransition(async () => {
      if (actionType === "product") {
        const result = await deleteProduct(deleteId);

        if (result.success) {
          toast.success(result.message, { duration: 2000 });
          closeModal();
        } else {
          toast.error(result.message, { duration: 3000 });
        }
      }

      if (actionType === "user") {
        const result = await deleteUser(deleteId);

        if (result.success) {
          toast.success(result.message, { duration: 2000 });
          closeModal();
        } else {
          toast.error(result.message, { duration: 3000 });
        }
      }

      if (actionType === "category") {
        const result = await deleteCategory(deleteId);

        if (result.success) {
          toast.success(result.message, { duration: 2000 });
          closeModal();
        } else {
          toast.error(result.message, { duration: 3000 });
        }
      }

      if (actionType === "coupon") {
        const result = await deleteCoupon(deleteId);

        if (result.success) {
          toast.success(result.message, { duration: 2000 });
          closeModal();
        } else {
          toast.error(result.message, { duration: 3000 });
        }
      }

      if (actionType === "address") {
        const result = await deleteAddress(deleteId);

        if (result.success) {
          toast.success(result.message, { duration: 2000 });
          closeModal();
        } else {
          toast.error(result.message, { duration: 3000 });
        }
      }

      if (actionType === "shippingMethod") {
        const result = await deleteShippingMethod(deleteId);

        if (result.success) {
          toast.success(result.message, { duration: 2000 });
          closeModal();
        } else {
          toast.error(result.message, { duration: 3000 });
        }
      }
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-999 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={closeModal}
      ></div>
      <div className="relative bg-white dark:bg-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-300 mb-2">
          {actionType === "product" && "آیا این محصول حذف شود؟"}
          {actionType === "category" && "آیا این دسته بندی حذف شود؟"}
          {actionType === "user" && "آیا این کاربر حذف شود؟"}
        </h3>
        <p className="text-gray-500 dark:text-gray-300 mb-6">
          {actionType === "product" &&
            "آیا از حذف این محصول اطمینان دارید؟ این عملیات غیر قابل بازگشت است"}
          {actionType === "category" &&
            "آیا از حذف این دسته بندی اطمینان دارید؟ این عملیات غیر قابل بازگشت است"}
          {actionType === "user" &&
            "آیا از حذف این کاربر اطمینان دارید؟ این عملیات غیر قابل بازگشت است"}
          {actionType === "coupon" &&
            "آیا از حذف این کد تخفیف اطمینان دارید؟ این عملیات غیر قابل بازگشت است"}
          {actionType === "address" &&
            "آیا از حذف این آدرس اطمینان دارید؟ این عملیات غیر قابل بازگشت است"}
          {actionType === "shippingMethod" &&
            "آیا از حذف این روش ارسال اطمینان دارید؟ این عملیات غیر قابل بازگشت است"}
        </p>

        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            disabled={isPending}
            className="flex-1 bg-red-600 dark:bg-red-600/60 hover:bg-red-500 dark:hover:bg-red-600/50 disabled:cursor-not-allowed text-white dark:text-gray-300 font-bold py-3 rounded-xl transition-all shadow-lg shadow-red-200 dark:shadow-none active:scale-95 flex items-center justify-center cursor-pointer"
          >
            {isPending ? (
              <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              "بله، حذف کن"
            )}
          </button>
          <button
            onClick={closeModal}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 dark:text-gray-700 dark:bg-gray-400 dark:hover:bg-gray-400/80 font-bold py-3 rounded-xl transition-all active:scale-95 cursor-pointer"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ConfirmModal;
