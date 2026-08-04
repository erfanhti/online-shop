import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
  onClick: () => void;
  iconSize?: number;
}

function DeleteButton({ onClick, iconSize = 22 }: DeleteButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="p-1.5 text-red-400 dark:hover:text-red-200 hover:bg-red-100 dark:hover:bg-red-700/60 rounded-lg transition-colors cursor-pointer"
      title="حذف"
    >
      <Trash2 size={iconSize} />
    </button>
  );
}

export default DeleteButton;
