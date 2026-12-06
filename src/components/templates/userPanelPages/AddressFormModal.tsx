"use client";

import { useActionState, useEffect, useState } from "react";
import { X, Save } from "lucide-react";
import {
  addAddress,
  AddressActionState,
  updateAddress,
} from "@/actions/profileActions";
import { useActionToast } from "@/hooks/useActionToast";
import type { IAddress } from "@/models/User";
import { IRAN_PROVINCES } from "@/data/iranLocations";
import { e2p } from "@/utils/replaceNumbers";
import PhoneNumberInput from "@/components/elements/PhoneNumberInput";

interface AddressFormModalProps {
  mode: "add" | "edit";
  address: IAddress | null;
  onClose: () => void;
}

interface FormFieldProps {
  label: string;
  name: string;
  defaultValue?: string;
  error?: string;
  disabled?: boolean;
  as?: "input" | "textarea";
}

const initialState: AddressActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function AddressFormModal({
  mode,
  address,
  onClose,
}: AddressFormModalProps) {
  const action = mode === "edit" ? updateAddress : addAddress;
  const [province, setProvince] = useState(address?.province ?? "");
  const [city, setCity] = useState(address?.city ?? "");
  const cities =
    IRAN_PROVINCES.find((item) => item.name === province)?.cities ?? [];

  const [state, formAction, isPending] = useActionState<
    AddressActionState,
    FormData
  >(action, initialState);

  useActionToast(state);

  useEffect(() => {
    if (state.success === true && state.message) {
      onClose();
    }
  }, [state]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg w-full max-w-lg p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold dark:text-gray-200 mb-6">
          {mode === "edit" ? "ویرایش آدرس" : "افزودن آدرس جدید"}
        </h3>

        <form action={formAction} className="space-y-4">
          {mode === "edit" && (
            <input type="hidden" name="addressId" defaultValue={address?._id} />
          )}

          <FormField
            label="عنوان آدرس (مثلا: خانه، محل کار)"
            name="title"
            defaultValue={address?.title}
            error={state?.errors?.title?.[0]}
            disabled={isPending}
          />

          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="استان"
              name="province"
              value={province}
              options={IRAN_PROVINCES.map(({ name }) => name)}
              error={state?.errors?.province?.[0]}
              disabled={isPending}
              onChange={(value) => {
                setProvince(value);
                setCity("");
              }}
            />
            <SelectField
              label="شهرستان"
              name="city"
              value={city}
              options={cities}
              error={state?.errors?.city?.[0]}
              disabled={isPending || !province}
              onChange={setCity}
            />
          </div>

          <FormField
            label="آدرس کامل"
            name="fullAddress"
            as="textarea"
            defaultValue={address?.fullAddress}
            error={state?.errors?.fullAddress?.[0]}
            disabled={isPending}
          />

          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="کد پستی (10 رقم)"
              name="postalCode"
              defaultValue={address?.postalCode}
              error={state?.errors?.postalCode?.[0]}
              disabled={isPending}
            />
            <PhoneNumberInput
              defaultValue={address?.phoneNumber}
              error={Boolean(state?.errors?.phoneNumber?.length)}
              disabled={isPending}
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 px-6 py-2.5 bg-sky-700 hover:bg-sky-600 text-white rounded-xl text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isPending ? "در حال ذخیره..." : "ذخیره آدرس"}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-6 py-2.5 bg-gray-100 dark:bg-gray-700 dark:text-gray-200 rounded-xl text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition cursor-pointer"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  name: string;
  value: string;
  options: readonly string[];
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

function SelectField({
  label,
  name,
  value,
  options,
  error,
  disabled,
  onChange,
}: SelectFieldProps) {
  const className = `disabled:opacity-60 w-full rounded-lg border px-3 py-2.5 bg-white dark:bg-gray-800 dark:text-gray-200 ${
    error
      ? "border-red-400 focus:ring-red-400"
      : "border-gray-200 dark:border-gray-600 focus:ring-sky-500 focus:border-sky-500"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={name}
        className={`text-sm font-medium ${error ? "text-red-500" : "text-gray-600 dark:text-gray-400"}`}
      >
        {error || label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={className}
        required
      >
        <option value="">{`انتخاب ${label}`}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function FormField({
  label,
  name,
  defaultValue,
  error,
  disabled,
  as = "input",
}: FormFieldProps) {
  const className = `disabled:opacity-60 w-full ${
    error
      ? "border-red-400 focus:ring-red-400"
      : "border-gray-200 dark:border-gray-600 focus:ring-sky-500 focus:border-sky-500"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={name}
        className={`text-sm font-medium ${error ? "text-red-500" : "text-gray-600 dark:text-gray-400"}`}
      >
        {error || e2p(label)}
      </label>
      {as === "textarea" ? (
        <textarea
          id={name}
          name={name}
          defaultValue={defaultValue}
          disabled={disabled}
          rows={2}
          className={className}
        />
      ) : (
        <input
          id={name}
          name={name}
          defaultValue={defaultValue}
          disabled={disabled}
          className={className}
        />
      )}
    </div>
  );
}
