import { cancelOrder } from "@/actions/orderActions";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";

interface CancelOrderModalProps {
  orderId: string;
  orderNumber: string;
  onClose: () => void;
  onSuccess: () => void;
  accessLevel: "ADMIN" | "USER";
}

interface CancelReason {
  value: string;
  label: string;
}

const adminReasons: CancelReason[] = [
  { value: "customer_request", label: "درخواست مشتری" },
  { value: "out_of_stock", label: "عدم موجودی کالا" },
  { value: "payment_issue", label: "مشکل در پرداخت" },
  { value: "shipping_issue", label: "مشکل در ارسال" },
  { value: "other", label: "سایر" },
];
const customerReasons: CancelReason[] = [
  { value: "price_too_high", label: "قیمت بالا" },
  { value: "delivery_too_long", label: "مدت زیاد ارسال" },
  { value: "no_longer_needed", label: "عدم احتیاج به محصول" },
  { value: "shipping_cost_too_high", label: "هزینه بالای ارسال و بسته‌بندی" },
  { value: "other", label: "سایر" },
];

export default function CancelOrderModal({
  orderId,
  orderNumber,
  onClose,
  onSuccess,
  accessLevel,
}: CancelOrderModalProps) {
  const [cancelReason, setCancelReason] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    if (!cancelReason.trim()) {
      toast.error("لطفاً دلیل لغو را وارد کنید");
      return;
    }

    startTransition(async () => {
      const result = await cancelOrder(orderId, cancelReason, description);
      if (result.success === true && result.message) {
        toast.success(result.message, { duration: 2000 });
        onSuccess();
      } else if (result.success === false && result.message) {
        toast.error(result.message, { duration: 5000 });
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
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl dark:text-gray-300 shadow-2xl w-full max-w-md max-h-full p-6 animate-in fade-in zoom-in duration-200 overflow-y-scroll no-scrollbar">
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
              <h3 className="text-base font-bold ">لغو سفارش</h3>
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
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              دلیل لغو سفارش{" "}
              {cancelReason !== "other" && (
                <span className="text-red-500"> *</span>
              )}
            </legend>

            <div className="flex flex-col gap-2">
              {(accessLevel === "ADMIN" ? adminReasons : customerReasons).map(
                (item) => (
                  <label
                    key={item.value}
                    className={`flex items-center gap-3 p-4 border rounded-xl transition cursor-pointer ${
                      cancelReason === item.value
                        ? "border-sky-600 bg-sky-50 dark:bg-gray-700"
                        : "border-gray-300 dark:border-gray-700"
                    } ${isPending ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      value={item.value}
                      checked={cancelReason === item.value}
                      onChange={(e) => setCancelReason(e.target.value)}
                      disabled={isPending}
                    />

                    <span>{item.label}</span>
                  </label>
                ),
              )}
            </div>
          </fieldset>

          <div>
            <label className="block mb-2 text-sm font-medium">
              توضیحات تکمیلی
              {cancelReason === "other" && (
                <span className="text-red-500"> *</span>
              )}
            </label>

            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isPending}
              required={cancelReason === "other"}
              placeholder="در صورت نیاز توضیحات بیشتری وارد کنید..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700! px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-red-400 resize-none"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-2">
          <button
            onClick={handleConfirm}
            disabled={isPending || !cancelReason.trim()}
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
