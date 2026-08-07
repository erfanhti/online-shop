import { e2p } from "@/utils/replaceNumbers";

interface InputErrorProps {
  error: string;
}

function InputError({ error }: InputErrorProps) {
  return (
    <>
      {error && (
        <span className="text-xs text-red-500 font-medium">{e2p(error)}</span>
      )}
    </>
  );
}

export default InputError;
