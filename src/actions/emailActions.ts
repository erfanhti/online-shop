"use server";

import resend, { FROM_EMAIL } from "@/utils/resend";
import OrderConfirmationEmail from "@/emails/OrderConfirmationEmail";
import ResetPasswordEmail from "@/emails/ResetPasswordEmail";

interface OrderProductInfo {
  name: string;
  price: number;
  quantity: number;
}

interface ShippingAddressInfo {
  title: string;
  province: string;
  city: string;
  fullAddress: string;
  postalCode: string;
  phoneNumber: string;
}

export interface OrderEmailData {
  orderNumber: string;
  products: OrderProductInfo[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalPrice: number;
  shippingAddress: ShippingAddressInfo;
  refId?: string;
}

interface EmailResult {
  success: boolean;
  id?: string;
}

// ─────────────────────────────────────────
// ارسال ایمیل تایید سفارش
// نکته: هرگز نباید خطای این تابع باعث fail شدن verify پرداخت بشه
// ─────────────────────────────────────────
export async function sendOrderConfirmationEmail(
  order: OrderEmailData,
  userEmail: string,
): Promise<EmailResult> {
  try {
    if (!userEmail) {
      console.warn("sendOrderConfirmationEmail: ایمیل کاربر موجود نیست");
      return { success: false };
    }

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: userEmail,
      subject: `سفارش شما با شماره ${order.orderNumber} ثبت شد`,
      react: OrderConfirmationEmail({ order }),
    });

    if (error) {
      console.error("Resend order email error:", error);
      return { success: false };
    }

    return { success: true, id: data?.id };
  } catch (error) {
    console.error("sendOrderConfirmationEmail error:", error);
    return { success: false };
  }
}

// ─────────────────────────────────────────
// ارسال ایمیل بازیابی رمز عبور
// ─────────────────────────────────────────
export async function sendResetPasswordEmail(
  userEmail: string,
  userName: string,
  token: string,
): Promise<EmailResult> {
  try {
    const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password/${token}`;

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: userEmail,
      subject: "بازیابی رمز عبور - نکست شاپ",
      react: ResetPasswordEmail({ resetUrl, userName }),
    });

    if (error) {
      console.error("Resend reset password email error:", error);
      return { success: false };
    }

    return { success: true, id: data?.id };
  } catch (error) {
    console.error("sendResetPasswordEmail error:", error);
    return { success: false };
  }
}
