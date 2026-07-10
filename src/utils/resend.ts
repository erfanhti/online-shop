//@ts-nocheck
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// آدرس فرستنده تستی Resend (فقط به ایمیل حساب Resend شما قابل ارسال است)
export const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

export default resend;
