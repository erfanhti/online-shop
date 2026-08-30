import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { verifyResetToken } from "@/actions/passwordResetActions";
import ResetPasswordPage from "@/components/templates/authPages/ResetPasswordPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";

export const instant = false;

interface ResetPasswordRouteProps {
  params: Promise<{ token: string }>;
}

export default function ResetPasswordRoute({ params }: ResetPasswordRouteProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      <ResetPassword params={params} />
    </Suspense>
  );
}

async function ResetPassword({ params }: ResetPasswordRouteProps) {
  await connection();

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

