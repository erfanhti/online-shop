//@ts-nocheck

import { Trash2 } from "lucide-react";

function DeleteButton({ deleteHandler, item }) {
  return (
    <button
      type="button"
      onClick={() => deleteHandler(item._id)}
      className="p-2 rounded-lg glass text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all duration-200 cursor-pointer hover:shadow-lg"
      title="حذف"
      aria-label="Delete"
    >
      <Trash2 size={18} strokeWidth={2} />
    </button>
  );
}

export default DeleteButton;
