import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { verifyResetToken } from "@/actions/passwordResetActions";
import ResetPasswordPage from "@/components/templates/authPages/ResetPasswordPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const instant = false;

interface ResetPasswordRouteProps {
  params: Promise<{ token: string }>;
}

async function ResetPassword({ params }: ResetPasswordRouteProps) {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  const { token } = await params;

  const { valid } = await verifyResetToken(token);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <ResetPasswordPage token={token} isValidToken={valid} />
    </div>
  );
}

export default ResetPassword;
