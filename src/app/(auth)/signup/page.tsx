import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SignupPage from "@/components/templates/authPages/SignupPage";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const instant = false;

async function Signup() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignupPage />
    </div>
  );
}

export default Signup;
