import SigninPage from "@/components/templates/authPages/SigninPage";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const instant = false;

interface SigninPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}

async function Signin({ searchParams }: SigninPageProps) {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  const { callbackUrl } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SigninPage callbackUrl={callbackUrl} />
    </div>
  );
}

export default Signin;
