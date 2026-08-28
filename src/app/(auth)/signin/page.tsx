import SigninPage from "@/components/templates/authPages/SigninPage";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const instant = false;

async function Signin() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SigninPage />
    </div>
  );
}

export default Signin;
