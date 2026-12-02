"use client";

import { useActionState, useEffect } from "react";
import { signupHandler } from "@/actions/authAction";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";
import InputError from "../../elements/InputError";
import { useActionToast } from "@/hooks/useActionToast";

function SignupPage() {
  const [state, formAction, isPending] = useActionState(signupHandler, null);
  const router = useRouter();

  useActionToast(
    state ?? { success: false, message: "", actionId: null },
    1500,
  );

  useEffect(() => {
    if (!state) return;

    if (state.success === true) {
      const timer = setTimeout(() => router.push("/signin"), 1600);
      return () => clearTimeout(timer);
    }
  }, [state, router]);

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#f5f8fc] px-4 py-8 dark:bg-[#101923] sm:px-8 lg:px-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-sky-200/50 blur-3xl dark:bg-sky-900/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-32 h-120 w-120 rounded-full bg-indigo-100/70 blur-3xl dark:bg-indigo-950/30"
      />

      <section className="relative grid w-full max-w-6xl overflow-hidden rounded-4xl border border-white/70 bg-white shadow-[0_32px_100px_-48px_rgba(15,45,75,0.35)] dark:border-white/10 dark:bg-[#17222e] lg:min-h-185 lg:grid-cols-[0.92fr_1.08fr]">
        <div className="flex flex-col justify-center px-6 py-9 sm:px-12 sm:py-12 lg:px-16 lg:py-14">
          <Link
            href="/"
            className="mb-8 inline-flex w-fit items-center gap-3 text-gray-800 dark:text-white"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-600/20">
              <ShoppingBag size={21} />
            </span>
            <span className="text-lg font-extrabold">نکست شاپ</span>
          </Link>

          <div className="mb-6">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:bg-sky-400/10 dark:text-sky-300">
              <Sparkles size={14} /> عضویت رایگان
            </span>
            <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              حساب خود را بسازید
            </h1>
            <p className="mt-3 text-sm leading-7 text-gray-500 dark:text-gray-400">
              چند قدم کوتاه تا تجربهٔ خریدی راحت و یکپارچه.
            </p>
          </div>

          <form action={formAction} className="flex flex-col gap-3.5">
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                نام و نام خانوادگی
              </label>
              <div className="relative">
                <UserRound
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  name="name"
                  id="name"
                  autoComplete="name"
                  placeholder="نام خود را وارد کنید"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pr-11! pl-4 text-sm transition placeholder:text-gray-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10"
                />
              </div>
              <div className="mt-1 min-h-4">
                {state?.errors?.name && (
                  <InputError error={state.errors.name} />
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                ایمیل
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  name="email"
                  id="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pr-11! pl-4 text-sm transition placeholder:text-gray-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10"
                />
              </div>
              <div className="mt-1 min-h-4">
                {state?.errors?.email && (
                  <InputError error={state.errors.email} />
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                رمز عبور
              </label>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  name="password"
                  id="password"
                  autoComplete="new-password"
                  placeholder="حداقل ۸ کاراکتر"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pr-11! pl-4 text-sm transition placeholder:text-gray-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10"
                />
              </div>
              <div className="mt-1 min-h-4">
                {state?.errors?.password && (
                  <InputError error={state.errors.password} />
                )}
              </div>
              <p className="mt-1 text-xs leading-5 text-gray-400">
                حداقل ۸ کاراکتر، شامل حروف انگلیسی و عدد
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                تکرار رمز عبور
              </label>
              <div className="relative">
                <Check
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="password"
                  name="confirmPassword"
                  id="confirmPassword"
                  autoComplete="new-password"
                  placeholder="رمز عبور را دوباره وارد کنید"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pr-11! pl-4 text-sm transition placeholder:text-gray-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10"
                />
              </div>
              <div className="mt-1 min-h-4">
                {state?.errors?.confirmPassword && (
                  <InputError error={state.errors.confirmPassword} />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-500/30 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <>
                  <span>در حال ثبت‌نام</span>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                </>
              ) : (
                <>
                  ساخت حساب کاربری <ArrowLeft size={17} />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
            قبلاً عضو شده‌اید؟{" "}
            <Link
              className="font-bold text-sky-700 hover:underline dark:text-sky-300"
              href="/signin"
            >
              وارد شوید
            </Link>
          </p>
          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck size={15} /> اطلاعات شما به‌صورت امن نگهداری می‌شود
          </p>
        </div>

        <aside className="relative hidden overflow-hidden bg-linear-to-br from-[#082b45] via-[#075985] to-[#0284c7] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, rgba(255,255,255,.38) 0 1px, transparent 1.5px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 -right-24 h-128 w-lg rounded-full border border-white/10 bg-white/5"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-16 right-12 h-72 w-72 rounded-full border border-white/10 bg-white/5"
          />
          <div className="relative z-10 flex items-center gap-2 text-sm font-semibold text-sky-100">
            <Sparkles size={16} /> قدم اول برای خریدی راحت‌تر
          </div>
          <div className="relative z-10 max-w-lg pb-4">
            <span className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-sky-50">
              به جمع نکست شاپ خوش آمدید
            </span>
            <h2 className="text-4xl font-black leading-[1.45]">
              حساب شما،
              <br />
              همراه انتخاب‌های شما.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-8 text-sky-100/85">
              سفارش‌ها را پیگیری کنید، خریدهایتان را مدیریت کنید و هر بار
              آسان‌تر به انتخاب‌های موردعلاقه‌تان برسید.
            </p>
            <div className="mt-9 grid grid-cols-2 gap-3 text-xs text-sky-50">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                <ShoppingBag size={18} className="mb-3" />
                پیگیری سفارش‌ها
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                <ShieldCheck size={18} className="mb-3" />
                حساب امن و شخصی
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default SignupPage;
