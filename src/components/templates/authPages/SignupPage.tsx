"use client";

import { useActionState, useEffect } from "react";
import { signupHandler } from "@/actions/authAction";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { e2p } from "@/utils/replaceNumbers";
import InputError from "../../elements/InputError";

function SignupPage() {
  const [state, formAction, isPending] = useActionState(
    signupHandler,
    null,
  );
  const router = useRouter();

  useEffect(() => {
    if (!state) return;

    if (state.success === true) {
      toast.success(state.message, { duration: 1500 });
      const timer = setTimeout(() => router.push("/signin"), 1600);
      return () => clearTimeout(timer);
    } else if (state.success === false) toast.error(state.message);
  }, [state, router]);

  return (
    <div className="flex flex-col items-center p-14 gap-5 max-w-lg w-full shadow-xl rounded-4xl bg-white dark:bg-gray-800">
      <h2 className="text-4xl font-bold text-sky-600">فرم ثبت نام</h2>
      <form
        action={formAction}
        className="flex flex-col gap-2 min-w-full max-w-xl [&_input]:bg-gray-300/50 [&_input]:p-3 [&_input]:rounded-lg [&_input]:focus:outline-none [&_input]:dark:bg-gray-600! [&_input]:dark:text-gray-300! [&_input]:focus:ring-1 [&_input]:focus:ring-sky-600 [&_input]:transition-all [&_input]:duration-300"
      >
        <label htmlFor="name" className="dark:text-gray-300">
          نام
        </label>
        <input
          type="text"
          name="name"
          id="name"
          placeholder="نام خود را وارد کنید"
        />
        <p>{state?.errors?.name && <InputError error={state.errors.name} />}</p>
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
        <label htmlFor="password" className="dark:text-gray-300">
          رمز عبور
        </label>
        <input
          type="password"
          name="password"
          id="password"
          placeholder="رمز عبور وارد کنید"
        />
        <p>
          {state?.errors?.password && (
            <InputError error={state.errors.password} />
          )}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          رمز عبور باید حداقل ۸ کاراکتر و شامل حروف انگلیسی و عدد باشد.
        </p>
        <label htmlFor="confirmPassword" className="dark:text-gray-300">
          تکرار رمز عبور
        </label>
        <input
          type="password"
          name="confirmPassword"
          id="confirmPassword"
          placeholder="رمز عبور را دوباره وارد کنید"
        />
        <p>
          {state?.errors?.confirmPassword && (
            <InputError error={state.errors.confirmPassword} />
          )}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
        >
          {isPending ? (
            <>
              <span>در حال ثبت نام</span>
              <span className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
            </>
          ) : (
            "ثبت نام"
          )}
        </button>
      </form>
      <p className="mt-4 text-center dark:text-gray-300">
        قبلا ثبت نام کرده‌اید؟{" "}
        <Link
          className="text-sky-600 underline hover:text-sky-70 transition"
          href="/signin"
        >
          ورود
        </Link>
      </p>
    </div>
  );
}

export default SignupPage;
