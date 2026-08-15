"use client";

import InputError from "@/components/elements/InputError";
import toast from "react-hot-toast";
import { e2p, sp } from "@/utils/replaceNumbers";
import { Loader2, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  type ShippingMethodActionState,
  editShippingMethod,
} from "@/actions/ShippingMethodActions";

interface ShippingMethod {
  _id: string;
  value: string;
  label: string;
  price: number;
  time: string;
}

interface EditShippingMethodModalProps {
  methods: ShippingMethod[];
}

const initialState: ShippingMethodActionState = { success: false, message: "" };

function EditShippingMethodModal({ methods }: EditShippingMethodModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mounted, setMounted] = useState(false);
  const [state, formAction, isPending] = useActionState<
    ShippingMethodActionState,
    FormData
  >(editShippingMethod, initialState);

  const methodId = searchParams.get("methodId");

  const method = methods?.find((i) => i._id === methodId);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (state?.success === true) {
      toast.success(state.message, { duration: 1500 });
      closeModal();
    } else if (state?.success === false || state?.errors) {
      toast.error(state.message, { duration: 2000 });
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("methodId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!methodId || !mounted) return null;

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
            ویرایش اطلاعات روش ارسال
          </h3>
        </div>
        <form action={formAction} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              کلید منحصربفرد (به زبان انگلسی بدون فاصله)
            </label>

            <input
              type="text"
              name="value"
              defaultValue={method?.value}
              placeholder="مثلا : express"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />

            <InputError error={state?.errors?.value} />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              عنوان نمایشی
            </label>

            <input
              type="text"
              name="label"
              defaultValue={method?.label}
              placeholder="مثلا : ارسال سریع"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />

            <InputError error={state?.errors?.label} />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              هزینه ارسال ( تومان )
            </label>

            <input
              type="number"
              name="price"
              defaultValue={method?.price}
              min="0"
              placeholder={e2p(`مثلا ${sp(200000)} تومان`)}
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />

            <InputError error={state?.errors?.price} />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              زمان ارسال
            </label>

            <input
              type="text"
              name="time"
              defaultValue={method?.time}
              placeholder="مثلا ۲ تا ۳ روز کاری"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />

            <InputError error={state?.errors?.time} />

            <input type="hidden" name="id" value={methodId} />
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
                "ویرایش روش ارسال"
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

export default EditShippingMethodModal;
