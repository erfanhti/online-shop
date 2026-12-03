"use client";

import { useState, type ChangeEvent } from "react";

interface PhoneNumberInputProps {
  name?: string;
  id?: string;
  label?: string;
  defaultValue?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function PhoneNumberInput({
  name = "phoneNumber",
  id = name,
  label = "شماره تلفن همراه",
  defaultValue = "",
  error,
  disabled = false,
  required = false,
}: PhoneNumberInputProps) {
  const [digits, setDigits] = useState(() =>
    defaultValue.replace(/^09?/, "").replace(/\D/g, "").slice(0, 10),
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    let nextDigits = event.currentTarget.value.replace(/\D/g, "");
    if (nextDigits.startsWith("98")) nextDigits = nextDigits.slice(2);
    if (nextDigits.startsWith("0")) nextDigits = nextDigits.slice(1);
    setDigits(nextDigits.slice(0, 10));
  };

  const normalizedValue = digits.length === 10 && digits.startsWith("9")
    ? `0${digits}`
    : digits;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={`text-sm font-medium ${error ? "text-red-500" : "text-gray-600 dark:text-gray-400"}`}
      >
        {error || label}
      </label>
      <div
        dir="ltr"
        className={`flex min-h-11 w-full items-stretch overflow-hidden rounded-xl border bg-white transition focus-within:ring-2 dark:bg-gray-800 ${
          error
            ? "border-red-400 focus-within:ring-red-400/20"
            : "border-gray-200 focus-within:border-sky-500 focus-within:ring-sky-500/20 dark:border-gray-600"
        } ${disabled ? "opacity-60" : ""}`}
      >
        <span className="flex shrink-0 items-center border-r border-gray-200 bg-gray-50 px-3 text-sm font-semibold text-gray-600 dark:border-gray-600 dark:bg-gray-700/70 dark:text-gray-300">
          +98
        </span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={digits}
          onChange={handleChange}
          disabled={disabled}
          maxLength={10}
          pattern="9[0-9]{9}"
          placeholder="912 345 6789"
          aria-invalid={Boolean(error)}
          required={required}
          className="min-w-0 flex-1 rounded-none! border-0 bg-transparent px-3 py-2 text-left tracking-[0.08em] text-gray-800 outline-none placeholder:tracking-normal placeholder:text-gray-400 focus:ring-0 dark:text-gray-100 dark:placeholder:text-gray-500"
        />
      </div>
      <input type="hidden" name={name} value={normalizedValue} />
    </div>
  );
}
