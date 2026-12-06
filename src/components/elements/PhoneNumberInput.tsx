"use client";

import { useState, type ChangeEvent } from "react";

interface PhoneNumberInputProps {
  name?: string;
  id?: string;
  label?: string;
  defaultValue?: string;
  error?: boolean;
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
  const [digits, setDigits] = useState(() => {
    let initialValue = defaultValue.trim();
    if (initialValue.startsWith("+98")) initialValue = initialValue.slice(3);
    else if (initialValue.startsWith("98")) initialValue = initialValue.slice(2);
    return initialValue.replace(/\D/g, "").slice(0, 11);
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDigits(event.currentTarget.value.replace(/\D/g, "").slice(0, 11));
  };

  const normalizedValue = digits.startsWith("0") ? digits : `0${digits}`;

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
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={digits}
          onChange={handleChange}
          disabled={disabled}
          maxLength={11}
          pattern="(^(0?9)|(\\+?989))\d{9}"
          placeholder="0912 345 6789"
          aria-invalid={Boolean(error)}
          required={required}
          className="min-w-0 flex-1 rounded-none! border-0 bg-transparent px-3 py-2 text-left tracking-[0.08em] text-gray-800 outline-none placeholder:tracking-normal placeholder:text-gray-400 focus:ring-0 dark:text-gray-100 dark:placeholder:text-gray-500"
        />
      </div>
      <input type="hidden" name={name} value={normalizedValue} />
    </div>
  );
}
