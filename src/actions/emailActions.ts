"use server";

import type { OrderEmailData } from "@/services/emailService";
import {
  sendOrderConfirmationEmail as sendOrderConfirmationEmailInternal,
  sendResetPasswordEmail as sendResetPasswordEmailInternal,
} from "@/services/emailService";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";

interface EmailResult {
  success: boolean;
  id?: string;
}

export type { OrderEmailData };

export async function sendOrderConfirmationEmail(
  order: OrderEmailData,
  userEmail: string,
): Promise<EmailResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false };
  }
  return sendOrderConfirmationEmailInternal(order, userEmail);
}

export async function sendResetPasswordEmail(
  userEmail: string,
  userName: string,
  token: string,
): Promise<EmailResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return { success: false };
  }
  return sendResetPasswordEmailInternal(userEmail, userName, token);
}
