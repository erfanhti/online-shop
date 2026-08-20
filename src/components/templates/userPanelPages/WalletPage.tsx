"use client";

import { useEffect, useState, useTransition, useActionState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { sp, e2p } from "@/utils/replaceNumbers";
import InputError from "@/components/elements/InputError";
import toast from "react-hot-toast";
import type { IWalletTransaction } from "@/models/WalletTransaction";
import {
  requestWalletCharge,
  getMyWalletTransactions,
  type WalletChargeActionState,
} from "@/actions/walletActions";
import {
  Wallet as WalletIcon,
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  ChevronRight,
  ChevronLeft,
  History,
} from "lucide-react";

interface WalletPageProps {
  initialBalance: number;
  initialTransactions: IWalletTransaction[];
  totalPages: number;
  total: number;
}

const TYPE_MAP: Record<
  IWalletTransaction["type"],
  { label: string; color: string; sign: "+" | "-" }
> = {
  charge: {
    label: "شارژ کیف پول",
    color: "text-green-600 dark:text-green-400",
    sign: "+",
  },
  payment: {
    label: "پرداخت سفارش",
    color: "text-red-600 dark:text-red-400",
    sign: "-",
  },
  refund: {
    label: "بازگشت وجه",
    color: "text-green-600 dark:text-green-400",
    sign: "+",
  },
  admin_add: {
    label: "افزایش توسط ادمین",
    color: "text-green-600 dark:text-green-400",
    sign: "+",
  },
  admin_deduct: {
    label: "کاهش توسط ادمین",
    color: "text-red-600 dark:text-red-400",
    sign: "-",
  },
};

const initialState: WalletChargeActionState = {
  success: false,
  message: "",
  errors: {},
  redirect: false,
  paymentUrl: "",
};

const QUICK_AMOUNTS = [100000, 200000, 500000, 1000000, 5000000];

export default function WalletPage({
  initialBalance,
  initialTransactions,
  totalPages: initialTotalPages,
  total: initialTotal,
}: WalletPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [amount, setAmount] = useState("");
  const [state, formAction, isPending] = useActionState<
    WalletChargeActionState,
    FormData
  >(requestWalletCharge, initialState);

  const [transactionsData, setTransactionsData] = useState({
    transactions: initialTransactions,
    totalPages: initialTotalPages,
    total: initialTotal,
  });
  const [page, setPage] = useState(1);
  const [isListPending, startTransition] = useTransition();

  useEffect(() => {
    const status = searchParams.get("status");
    if (!status) return;

    if (status === "success")
      toast.success("کیف پول شما با موفقیت شارژ شد", { duration: 3000 });
    else if (status === "failed")
      toast.error("شارژ کیف پول ناموفق بود", { duration: 4000 });
    else if (status === "review")
      toast.error(
        "پرداخت ثبت شده اما تأیید شارژ کیف پول کامل نشد؛ موجودی پس از بررسی به‌روزرسانی می‌شود",
        { duration: 6000 },
      );

    const params = new URLSearchParams(searchParams);
    params.delete("status");
    router.replace(
      params.toString() ? `${pathname}?${params.toString()}` : pathname,
      { scroll: false },
    );
  }, []);

  useEffect(() => {
    if (state.success === true && state.redirect && state.paymentUrl) {
      window.location.href = state.paymentUrl;
    } else if (state.success === false && state.message) {
      toast.error(state.message, { duration: 2500 });
    }
  }, [state]);

  const fetchPage = (newPage: number) => {
    setPage(newPage);
    startTransition(async () => {
      const result = await getMyWalletTransactions({
        page: newPage,
        limit: 10,
      });
      if (result.success && result.totalPages && result.total) {
        setTransactionsData({
          transactions: result.transactions,
          totalPages: result.totalPages,
          total: result.total,
        });
      }
    });
  };

  const { transactions, totalPages } = transactionsData;

  return (
    <div className="space-y-6">
      {/* هدر و موجودی */}
      <div className="bg-linear-to-l from-sky-600 to-sky-800 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-sm">
            <WalletIcon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">کیف پول من</h1>
        </div>
        <p className="text-sky-100 text-sm mb-1">موجودی فعلی</p>
        <p className="text-3xl font-black">{sp(initialBalance)} تومان</p>
      </div>

      {/* فرم شارژ */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2 mb-5">
          <span className="w-1.5 h-6 bg-sky-500 rounded-full"></span>
          شارژ کیف پول
        </h2>

        <form action={formAction} className="space-y-4">
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">
              مبلغ شارژ (تومان)
            </label>
            <input
              type="number"
              name="amount"
              min="100000"
              step="10000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="حداقل ۱۰۰,۰۰۰ تومان"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700! dark:text-gray-200!"
            />
            <InputError error={state?.errors?.amount} />
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setAmount(String(q))}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition cursor-pointer ${
                  amount === String(q)
                    ? "bg-sky-700 text-white border-sky-700"
                    : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-sky-500"
                }`}
              >
                {sp(q)} تومان
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-sky-700 hover:bg-sky-600 disabled:bg-gray-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                در حال اتصال به درگاه...
              </>
            ) : (
              "شارژ از طریق درگاه پرداخت"
            )}
          </button>
        </form>
      </div>

      {/* تاریخچه تراکنش‌ها */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2 mb-5">
          <History className="w-5 h-5 text-sky-500" />
          تاریخچه تراکنش‌ها
          <span className="text-xs font-normal text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
            {e2p(transactionsData.total)} تراکنش
          </span>
        </h2>

        {transactions.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">
            هنوز تراکنشی در کیف پول شما ثبت نشده است
          </p>
        ) : (
          <div className="space-y-2">
            {transactions.map((t) => {
              const info = TYPE_MAP[t.type] || {
                label: t.type,
                color: "text-gray-600",
                sign: "",
              };
              const isPositive = info.sign === "+";
              return (
                <div
                  key={t._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isPositive
                          ? "bg-green-100 dark:bg-green-900/30"
                          : "bg-red-100 dark:bg-red-900/30"
                      }`}
                    >
                      {isPositive ? (
                        <ArrowUpCircle
                          size={18}
                          className="text-green-600 dark:text-green-400"
                        />
                      ) : (
                        <ArrowDownCircle
                          size={18}
                          className="text-red-600 dark:text-red-400"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                        {info.label}
                      </p>
                      {t.description && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {t.description}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-0.5">
                        {t.createdAt &&
                          e2p(
                            new Date(t.createdAt).toLocaleDateString("fa-IR"),
                          )}
                      </p>
                    </div>
                  </div>
                  <span className={`font-bold text-sm ${info.color}`}>
                    {info.sign} {sp(t.amount)} تومان
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs text-gray-400">
              صفحه {e2p(page)} از {e2p(totalPages)}
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || isListPending}
                onClick={() => fetchPage(page - 1)}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
              >
                <ChevronRight size={14} />
              </button>
              <button
                disabled={page >= totalPages || isListPending}
                onClick={() => fetchPage(page + 1)}
                className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
              >
                <ChevronLeft size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
