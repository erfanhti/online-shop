//@ts-nocheck

import { Trash2 } from "lucide-react";

function DeleteButton({ deleteHandler, item, size = 22 }) {
  return (
    <button
      type="button"
      onClick={() => deleteHandler(item._id)}
      className="p-1.5 text-red-400 dark:hover:text-red-200 hover:bg-red-100 dark:hover:bg-red-700/60 rounded-lg transition-colors cursor-pointer"
      title="حذف"
    >
      <Trash2 size={size}/>
    </button>
  );
}

export default DeleteButton;
