"use client";

import toast from "react-hot-toast";
import InputError from "@/components/elements/InputError";
import { sp } from "@/utils/replaceNumbers";
import { Loader2, Wallet as WalletIcon, X, Plus, Minus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  type AdminWalletActionState,
  adminAdjustWallet,
  getUserWallet,
} from "@/actions/walletActions";

interface EditUserWalletModalProps {
  userId: string;
  userName: string;
}

type WalletActionType = "add" | "deduct";

const initialState: AdminWalletActionState = { success: false, message: "" };

function EditUserWalletModal({ userId, userName }: EditUserWalletModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mounted, setMounted] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [isBalancePending, startTransition] = useTransition();
  const [actionType, setActionType] = useState<WalletActionType>("add");

  const [state, formAction, isPending] = useActionState<
    AdminWalletActionState,
    FormData
  >(adminAdjustWallet, initialState);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!userId) {
      setBalance(null);
      return;
    }

    setBalance(null);

    startTransition(async () => {
      const res = await getUserWallet(userId);
      if (res.success && typeof res.balance === "number")
        setBalance(res.balance);
    });
  }, [userId]);

  useEffect(() => {
    if (state.success === true && state.message) {
      toast.success(state.message, { duration: 1500 });
      if (typeof state.newBalance === "number") setBalance(state.newBalance);
    } else if (state.success === false && state.message) {
      toast.error(state.message, { duration: 2500 });
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("walletUserId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!userId || !mounted) return null;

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

        <div className="flex items-center gap-3 mb-2">
          <span className="w-2 h-7 bg-sky-600 rounded-full"></span>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-300">
            مدیریت کیف پول
          </h3>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {userName ? `کاربر: ${userName}` : "کاربر ناشناس"}
        </p>

        <div className="flex items-center gap-3 p-4 bg-sky-50 dark:bg-sky-900/20 rounded-xl mb-6">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/40 flex items-center justify-center shrink-0">
            <WalletIcon size={20} className="text-sky-600 dark:text-sky-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              موجودی فعلی
            </p>
            <p className="text-lg font-black text-sky-700 dark:text-sky-400">
              {isBalancePending ? "در حال دریافت ..." : `${sp(balance)} تومان`}
            </p>
          </div>
        </div>

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="userId" value={userId} />
          <input type="hidden" name="action" value={actionType} />

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActionType("add")}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-bold border transition cursor-pointer ${
                actionType === "add"
                  ? "bg-green-50 dark:bg-green-900/20 border-green-400 text-green-700 dark:text-green-400"
                  : "border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400"
              }`}
            >
              <Plus size={16} />
              افزایش موجودی
            </button>
            <button
              type="button"
              onClick={() => setActionType("deduct")}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-bold border transition cursor-pointer ${
                actionType === "deduct"
                  ? "bg-red-50 dark:bg-red-900/20 border-red-400 text-red-700 dark:text-red-400"
                  : "border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400"
              }`}
            >
              <Minus size={16} />
              کاهش موجودی
            </button>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              مبلغ (تومان)
            </label>
            <input
              type="number"
              name="amount"
              min="1"
              placeholder="مثلا: 100000"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />
            <InputError error={state?.errors?.amount} />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              یادداشت (اختیاری)
            </label>
            <input
              type="text"
              name="description"
              placeholder="مثلا: جبران خسارت مرجوعی"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="submit"
              disabled={isPending}
              className={`flex-1 flex items-center justify-center gap-2 py-3 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition active:scale-95 cursor-pointer shadow-lg dark:shadow-none ${
                actionType === "add"
                  ? "bg-green-600 hover:bg-green-500"
                  : "bg-red-600 hover:bg-red-500"
              }`}
            >
              {isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : actionType === "add" ? (
                "افزایش موجودی"
              ) : (
                "کاهش موجودی"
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

export default EditUserWalletModal;
