"use server";

import api from "@/lib/api";
import { signupSchema } from "@/lib/validation";
import { z } from "zod";

type AuthFormErrors = z.inferFlattenedErrors<
  typeof signupSchema
>["fieldErrors"];

export interface SignupActionState {
  success: boolean;
  message: string;
  errors?: AuthFormErrors;
  actionId?: string | null;
}

interface SignupApiResponse {
  success: boolean;
  message?: string;
  error?: string;
}

async function signupHandlerInternal(
  _previousState: SignupActionState | null | undefined,
  formData: FormData,
): Promise<SignupActionState | undefined> {
  const form = Object.fromEntries(formData.entries());

  const validateFields = signupSchema.safeParse(form);

  if (!validateFields.success) {
    return {
      success: false,
      errors: validateFields.error.flatten().fieldErrors,
      message: "لطفا خطاهای مشخص شده را اصلاح کنید",
    };
  }

  try {
    const res = await api.post<SignupApiResponse>(
      "auth/signup",
      validateFields.data,
    );

    if (res.success === true) {
      return { success: true, message: res.message as string };
    } else {
      return { success: false, message: res.error as string };
    }
  } catch (error: unknown) {
    console.error("Signup error:", error);
    if (error instanceof Error) {
      console.error("Signup error details:", {
        message: error.message,
        cause: error.cause,
        code: "code" in error ? error.code : undefined,
        status:
          "response" in error && error.response
            ? (error.response as { status?: number }).status
            : undefined,
      });
    }
    return {
      success: false,
      message:
        (error as { response?: { data?: { error?: string } } } | null)?.response?.data?.error ??
        "خطایی رخ داد",
    };
  }
}

async function signupHandler(
  previousState: SignupActionState | null | undefined,
  formData: FormData,
): Promise<SignupActionState | undefined> {
  const result = await signupHandlerInternal(previousState, formData);
  return result ? { ...result, actionId: crypto.randomUUID() } : undefined;
}

export { signupHandler };
