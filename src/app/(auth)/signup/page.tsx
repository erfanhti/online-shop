import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SignupPage from "@/components/templates/authPages/SignupPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ثبت‌نام",
  description: "برای خرید سریع‌تر و مدیریت سفارش‌ها در نکست شاپ ثبت‌نام کنید.",
  robots: { index: false, follow: false },
};

export const instant = false;

async function Signup() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <SignupPage />
    </div>
  );
}

export default Signup;
