//@ts-nocheck
"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import GlassButton from "../primitives/GlassButton";

function SignOutButton() {
  return (
    <GlassButton
      onClick={() => signOut({ callbackUrl: "/" })}
      variant="danger"
      size="md"
      icon={<LogOut size={16} className="scale-x-[-1]" />}
      iconPosition="right"
    >
      خروج
    </GlassButton>
  );
}

export default SignOutButton;
