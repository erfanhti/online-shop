"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { signinSchema } from "@/lib/validation";
import InputError from "../../elements/InputError";
import { z } from "zod";

type SigninFormErrors = z.inferFlattenedErrors<
  typeof signinSchema
>["fieldErrors"];

interface SigninPageProps {
  callbackUrl?: string;
}

interface SigninActionState {
  success?: boolean;
  message?: string;
  error?: string;
  errors?: SigninFormErrors;
}

function SigninPage({ callbackUrl }: SigninPageProps) {
  const [state, formAction, isPending] = useActionState<
    SigninActionState | null | undefined,
    FormData
  >(signinHandler, null);
  const router = useRouter();
  const safeCallbackUrl =
    callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/";

  async function signinHandler(
    _previousState: SigninActionState | null | undefined,
    formData: FormData,
  ): Promise<SigninActionState | undefined> {
    const form = Object.fromEntries(formData.entries());
    const validateFields = signinSchema.safeParse(form);

    if (!validateFields.success) {
      return {
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفاً خطاهای مشخص‌شده را اصلاح کنید",
      };
    }

    try {
      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (res && !res.error) {
        toast.success("با موفقیت وارد حساب کاربری خود شدید", {
          duration: 1500,
        });
        setTimeout(() => router.replace(safeCallbackUrl), 1500);
        return {
          success: true,
          message: "با موفقیت وارد حساب کاربری خود شدید",
        };
      } else if (res?.error) {
        toast.error(res.error, { duration: 2000 });
        return { success: false, error: res.error };
      }
    } catch (error) {
      console.error("Signin Page Error:", error);
      toast.error("مشکلی در سمت سرور رخ داده است");
    }
  }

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

      <section className="relative grid w-full max-w-6xl overflow-hidden rounded-4xl border border-white/70 bg-white shadow-[0_32px_100px_-48px_rgba(15,45,75,0.35)] dark:border-white/10 dark:bg-[#17222e] lg:min-h-172.5 lg:grid-cols-[0.92fr_1.08fr]">
        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16">
          <Link
            href="/"
            className="mb-10 inline-flex w-fit items-center gap-3 text-gray-800 dark:text-white"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-600/20">
              <ShoppingBag size={21} />
            </span>
            <span className="text-lg font-extrabold">نکست شاپ</span>
          </Link>

          <div className="mb-8">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:bg-sky-400/10 dark:text-sky-300">
              <Sparkles size={14} /> خوش آمدید
            </span>
            <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              ورود به حساب کاربری
            </h1>
            <p className="mt-3 text-sm leading-7 text-gray-500 dark:text-gray-400">
              برای ادامهٔ خرید و پیگیری سفارش‌ها وارد حساب خود شوید.
            </p>
          </div>

          <form action={formAction} className="flex flex-col gap-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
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
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3.5 pr-11! pl-4 text-sm transition placeholder:text-gray-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10"
                />
              </div>
              <div className="mt-1.5 min-h-4">
                {state?.errors?.email && (
                  <InputError error={state.errors.email} />
                )}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-gray-700 dark:text-gray-200"
                >
                  رمز عبور
                </label>
                <Link
                  className="text-xs font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-300"
                  href="/forgot-password"
                >
                  فراموشی رمز عبور؟
                </Link>
              </div>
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
                  autoComplete="current-password"
                  placeholder="رمز عبور خود را وارد کنید"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3.5 pr-11! pl-4 text-sm transition placeholder:text-gray-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10"
                />
              </div>
              <div className="mt-1.5 min-h-4">
                {state?.errors?.password && (
                  <InputError error={state.errors.password} />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="mt-1 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-500/30 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <>
                  <span>در حال ورود</span>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                </>
              ) : (
                <>
                  ورود به حساب <ArrowLeft size={17} />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500 dark:text-gray-400">
            حساب کاربری ندارید؟{" "}
            <Link
              className="font-bold text-sky-700 hover:underline dark:text-sky-300"
              href="/signup"
            >
              ثبت‌نام کنید
            </Link>
          </p>
          <p className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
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
            <Sparkles size={16} /> خریدی ساده‌تر، تجربه‌ای بهتر
          </div>
          <div className="relative z-10 max-w-lg pb-4">
            <span className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-sky-50">
              همه‌چیز برای انتخابی مطمئن
            </span>
            <h2 className="text-4xl font-black leading-[1.45]">
              انتخاب‌های خوب،
              <br />
              از اینجا شروع می‌شوند.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-8 text-sky-100/85">
              وارد حساب خود شوید و خریدها، سفارش‌ها و تجربهٔ شخصی‌سازی‌شدهٔ نکست
              شاپ را یک‌جا دنبال کنید.
            </p>
            <div className="mt-10 flex items-center gap-3 text-sm text-sky-100">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                <ShieldCheck size={19} />
              </span>{" "}
              تجربهٔ خرید امن و قابل‌اعتماد
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default SigninPage;
