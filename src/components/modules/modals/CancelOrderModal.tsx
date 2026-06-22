//@ts-nocheck

import { cancelOrder } from "@/actions/orderActions";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";

export default function CancelOrderModal({
  orderId,
  orderNumber,
  onClose,
  onSuccess,
}) {
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    if (!reason.trim()) {
      toast.error("لطفاً دلیل لغو را وارد کنید");
      return;
    }

    startTransition(async () => {
      const result = await cancelOrder(orderId, reason.trim());
      if (result.success) {
        toast.success(result.message, { duration: 2000 });
        onSuccess();
      } else {
        toast.error(result.message, { duration: 3000 });
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={!isPending ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
              <AlertTriangle
                size={20}
                className="text-red-600 dark:text-red-400"
              />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
                لغو سفارش
              </h3>
              <p className="text-xs text-gray-400 font-mono mt-0.5">
                {orderNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isPending}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Warning */}
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl p-3 mb-5">
          <p className="text-sm text-red-700 dark:text-red-400 leading-relaxed">
            با لغو این سفارش، موجودی محصولات به انبار بازمی‌گردد. این عملیات
            قابل بازگشت نیست.
          </p>
        </div>

        {/* Reason textarea */}
        <div className="flex flex-col gap-1.5 mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            دلیل لغو سفارش <span className="text-red-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isPending}
            rows={3}
            placeholder="مثلاً: درخواست مشتری، عدم موجودی کافی، مشکل در پرداخت..."
            className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700! px-4 py-3 text-sm text-gray-800 dark:text-gray-200 outline-none focus:ring-2 focus:ring-red-400 dark:focus:ring-red-600 focus:border-transparent transition resize-none disabled:opacity-60"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            disabled={isPending || !reason.trim()}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-700 hover:bg-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition active:scale-95 cursor-pointer shadow-lg  dark:shadow-none"
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                در حال لغو...
              </>
            ) : (
              "تأیید و لغو سفارش"
            )}
          </button>
          <button
            onClick={onClose}
            disabled={isPending}
            className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-bold rounded-xl transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}
