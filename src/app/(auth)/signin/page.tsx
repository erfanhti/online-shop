//@ts-nocheck

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SigninPage from "@/components/templates/authPages/SigninPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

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
