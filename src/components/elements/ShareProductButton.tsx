"use client";

import { Share2 } from "lucide-react";
import toast from "react-hot-toast";

function ShareProductButton() {
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("لینک کپی شد");
  };
  return (
    <button
      onClick={handleShare}
      className="p-3 rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 font-medium w-fit md:w-auto  cursor-pointer bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm"
    >
      <Share2 className="w-5 h-5 transition-transform active:scale-75" />
    </button>
  );
}

export default ShareProductButton;
