import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ForgotPasswordPage from "@/components/templates/authPages/ForgotPasswordPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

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
