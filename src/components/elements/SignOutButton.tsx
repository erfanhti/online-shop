//@ts-nocheck
"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="relative p-2.5 flex gap-2 items-center text-sm rounded-2xl bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-700 hover:text-white transition-all duration-300 cursor-pointer shadow-md"
    >
      خروج
      <LogOut strokeWidth={1.5} className="scale-x-[-1]" />
    </button>
  );
}

export default SignOutButton;
