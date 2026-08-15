import { e2p } from "@/utils/replaceNumbers";

interface InputErrorProps {
  error?: string | string[];
}

function InputError({ error }: InputErrorProps) {
  if (!error) return null;

  const message = Array.isArray(error) ? error[0] : error;

  return (
    <span className="text-xs text-red-500 font-medium">{e2p(message)}</span>
  );
}

export default InputError;
