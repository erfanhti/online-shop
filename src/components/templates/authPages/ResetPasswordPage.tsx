"use client";

import { useActionState, useEffect } from "react";
import { resetPassword } from "@/actions/passwordResetActions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import InputError from "../../elements/InputError";
import type { ResetPasswordActionState } from "@/actions/passwordResetActions";

interface ResetPasswordPageProps {
  token: string;
  isValidToken: boolean;
}

function ResetPasswordPage({
  token,
  isValidToken,
}: ResetPasswordPageProps) {
  const router = useRouter();
  const resetPasswordWithToken = resetPassword.bind(null, token);
  const [state, formAction, isPending] = useActionState<
    ResetPasswordActionState | null | undefined,
    FormData
  >(
    resetPasswordWithToken,
    null,
  );

  useEffect(() => {
    if (!state) return;

    if (state.success === true) {
      toast.success(state.message, { duration: 1500 });
      const timer = setTimeout(() => router.push("/signin"), 1600);
      return () => clearTimeout(timer);
    } else if (state.success === false) {
      toast.error(state.message);
    }
  }, [state, router]);

  if (!isValidToken) {
    return (
      <div className="flex flex-col items-center p-14 gap-5 max-w-lg w-full shadow-xl rounded-4xl bg-white dark:bg-gray-800 text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
          لینک نامعتبر یا منقضی شده
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          این لینک بازیابی رمز عبور دیگر معتبر نیست. لطفا دوباره درخواست بازیابی
          رمز عبور دهید.
        </p>
        <Link
          href="/forgot-password"
          className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 rounded-xl transition-all text-center"
        >
          درخواست لینک جدید
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-14 gap-5 max-w-lg w-full shadow-xl rounded-4xl bg-white dark:bg-gray-800">
      <h2 className="text-3xl font-bold text-sky-600">تنظیم رمز عبور جدید</h2>
      <form
        action={formAction}
        className="flex flex-col gap-2 min-w-full max-w-xl [&_input]:bg-gray-300/50 [&_input]:p-3 [&_input]:rounded-lg [&_input]:focus:outline-none [&_input]:dark:bg-gray-600! [&_input]:dark:text-gray-300! [&_input]:focus:ring-1 [&_input]:focus:ring-sky-600 [&_input]:transition-all [&_input]:duration-300"
      >
        <label htmlFor="password" className="dark:text-gray-300">
          رمز عبور جدید
        </label>
        <input
          type="password"
          name="password"
          id="password"
          placeholder="رمز عبور جدید را وارد کنید"
        />
        <p>
          {state?.errors?.password && (
            <InputError error={state.errors.password} />
          )}
        </p>

        <label htmlFor="confirmPassword" className="dark:text-gray-300">
          تکرار رمز عبور جدید
        </label>
        <input
          type="password"
          name="confirmPassword"
          id="confirmPassword"
          placeholder="رمز عبور جدید را دوباره وارد کنید"
        />
        <p>
          {state?.errors?.confirmPassword && (
            <InputError error={state.errors.confirmPassword} />
          )}
        </p>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer mt-2"
        >
          {isPending ? (
            <>
              <span>در حال ثبت</span>
              <span className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
            </>
          ) : (
            "ثبت رمز عبور جدید"
          )}
        </button>
      </form>
    </div>
  );
}

export default ResetPasswordPage;
