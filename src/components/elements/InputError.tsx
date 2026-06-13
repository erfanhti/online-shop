//@ts-nocheck

import { e2p } from "@/utils/replaceNumbers";

function InputError({ error }) {
  return (
    <>
      {error && (
        <span className="text-xs text-red-500 font-medium">{e2p(error)}</span>
      )}
    </>
  );
}

export default InputError;
