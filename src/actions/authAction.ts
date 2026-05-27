//@ts-nocheck
"use server";

import api from "@/lib/api";
import { signupSchema } from "@/lib/validation";
import { redirect } from "next/navigation";

async function signupHandler(previousState, formData) {
  const form = Object.fromEntries(formData.entries());

  const validateFields = signupSchema.safeParse(form);

  if (!validateFields.success) {
    return {
      errors: validateFields.error.flatten().fieldErrors,
      message: "لطفا خطاهای مشخص شده را اصلاح کنید",
    };
  }

  try {
    const res = await api.post("auth/signup", form);
    if (res.success === true) {
      return { success: true, message: res.message };
    } else if (res.success === false) {
      return { success: false, message: res.error };
    }
  } catch (error) {
    return { success: false, message: error.data?.error };
  }
}

export { signupHandler };
