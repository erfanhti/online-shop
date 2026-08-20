"use client";

import { useActionState, useEffect } from "react";
import { requestPasswordReset } from "@/actions/passwordResetActions";
import Link from "next/link";
import toast from "react-hot-toast";
import InputError from "../../elements/InputError";
import type { ForgotPasswordActionState } from "@/actions/passwordResetActions";

function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState<
    ForgotPasswordActionState | null | undefined,
    FormData
  >(
    requestPasswordReset,
    null,
  );

  useEffect(() => {
    if (!state) return;
    if (state.success === true) {
      toast.success(state.message, { duration: 3000 });
    } else if (state.success === false && !state.errors) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <div className="flex flex-col items-center p-14 gap-5 max-w-lg w-full shadow-xl rounded-4xl bg-white dark:bg-gray-800">
      <h2 className="text-3xl font-bold text-sky-600 text-center">
        فراموشی رمز عبور
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center -mt-2">
        ایمیل حساب کاربری خود را وارد کنید تا لینک بازیابی رمز عبور برایتان
        ارسال شود.
      </p>

      {state?.success === true ? (
        <div className="w-full p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/40 rounded-xl text-center">
          <p className="text-sm text-green-700 dark:text-green-400">
            {state.message}
          </p>
        </div>
      ) : (
        <form
          action={formAction}
          className="flex flex-col gap-2 min-w-full max-w-xl [&_input]:bg-gray-300/50 [&_input]:p-3 [&_input]:rounded-lg [&_input]:focus:outline-none [&_input]:dark:bg-gray-600! [&_input]:dark:text-gray-300! [&_input]:focus:ring-1 [&_input]:focus:ring-sky-600 [&_input]:transition-all [&_input]:duration-300"
        >
          <label htmlFor="email" className="dark:text-gray-300">
            ایمیل
          </label>
          <input
            type="text"
            name="email"
            id="email"
            placeholder="ایمیل خود را وارد کنید"
          />
          <p>
            {state?.errors?.email && <InputError error={state.errors.email} />}
          </p>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer mt-2"
          >
            {isPending ? (
              <>
                <span>در حال ارسال</span>
                <span className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
              </>
            ) : (
              "ارسال لینک بازیابی"
            )}
          </button>
        </form>
      )}

      <p className="mt-4 text-center dark:text-gray-300">
        <Link
          className="text-sky-600 underline hover:text-sky-70 transition"
          href="/signin"
        >
          بازگشت به صفحه ورود
        </Link>
      </p>
    </div>
  );
}

export default ForgotPasswordPage;
