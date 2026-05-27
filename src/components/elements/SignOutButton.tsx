//@ts-nocheck
"use client";

import { signOut } from "next-auth/react";
import { HiArrowLeftStartOnRectangle } from "react-icons/hi2";

function SignOutButton() {
  return (
    <div className="flex gap-3 text-md">
      <button
        onClick={() => signOut()}
        className="flex gap-2 items-center bg-red-50 dark:bg-red-700/40 text-red-500 dark:text-gray-300 px-2 py-1 rounded-xl hover:bg-red-100 dark:hover:bg-red-700/50 transition-all border border-red-100 dark:border-red-700/50 cursor-pointer"
      >
        خروج
        <HiArrowLeftStartOnRectangle size="1.4rem" />
      </button>
    </div>
  );
}

export default SignOutButton;
