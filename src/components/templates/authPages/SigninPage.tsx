"use client";

import Link from "next/link";
import { e2p } from "@/utils/replaceNumbers";
import { useActionState } from "react";
import { signinSchema } from "@/lib/validation";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ThemeContext } from "@/context/ThemeContext";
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
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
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
    <div className="flex flex-col items-center p-14 gap-5 max-w-lg w-full shadow-xl rounded-4xl bg-white dark:bg-gray-800">
      <h2 className="text-4xl font-bold text-sky-600">فرم ورود </h2>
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

        <p className="text-left -mt-1">
          <Link
            className="text-xs text-sky-600 hover:underline"
            href="/forgot-password"
          >
            رمز عبور خود را فراموش کرده‌اید؟
          </Link>
        </p>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
        >
          {isPending ? (
            <>
              <span>در حال ورود</span>
              <span className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
            </>
          ) : (
            "ورود"
          )}
        </button>
      </form>
      <p className="mt-4 text-center dark:text-gray-300">
        حساب کاربری ندارید؟{" "}
        <Link
          className="text-sky-600 underline hover:text-sky-70 transition"
          href="/signup"
        >
          ثبت نام
        </Link>
      </p>
    </div>
  );
}

export default SigninPage;
