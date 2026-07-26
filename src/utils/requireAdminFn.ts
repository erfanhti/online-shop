"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";

// بررسی ادمین بودن
export async function requireAdmin(): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session || session?.user?.role !== "ADMIN") {
    const error = new Error(
      "شما دسترسی لازم برای این عملیات را ندارید",
    ) as Error & {
      isAuthError: true;
    };
    error.isAuthError = true;
    throw error;
  }
}
