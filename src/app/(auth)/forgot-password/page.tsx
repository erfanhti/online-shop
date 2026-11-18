import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ForgotPasswordPage from "@/components/templates/authPages/ForgotPasswordPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "بازیابی رمز عبور",
  description: "رمز عبور حساب کاربری نکست شاپ خود را بازیابی کنید.",
  robots: { index: false, follow: false },
};

export const instant = false;

async function ForgotPassword() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center">
      <ForgotPasswordPage />
    </div>
  );
}

export default ForgotPassword;
