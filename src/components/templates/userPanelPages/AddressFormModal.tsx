"use client";

import { useActionState, useEffect } from "react";
import toast from "react-hot-toast";
import { X, Save } from "lucide-react";
import {
  addAddress,
  AddressActionState,
  updateAddress,
} from "@/actions/profileActions";
import type { IAddress } from "@/models/User";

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
};

export default function AddressFormModal({
  mode,
  address,
  onClose,
}: AddressFormModalProps) {
  const action = mode === "edit" ? updateAddress : addAddress;

  const [state, formAction, isPending] = useActionState<
    AddressActionState,
    FormData
  >(action, initialState);

  useEffect(() => {
    if (state.success === true && state.message) {
      toast.success(state.message);
      onClose();
    } else if (state.success === false && state.message) {
      toast.error(state.message);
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
            <FormField
              label="استان"
              name="province"
              defaultValue={address?.province}
              error={state?.errors?.province?.[0]}
              disabled={isPending}
            />
            <FormField
              label="شهر"
              name="city"
              defaultValue={address?.city}
              error={state?.errors?.city?.[0]}
              disabled={isPending}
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
              label="کد پستی"
              name="postalCode"
              defaultValue={address?.postalCode}
              error={state?.errors?.postalCode?.[0]}
              disabled={isPending}
            />
            <FormField
              label="شماره موبایل"
              name="phoneNumber"
              defaultValue={address?.phoneNumber}
              error={state?.errors?.phoneNumber?.[0]}
              disabled={isPending}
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

function FormField({
  label,
  name,
  defaultValue,
  error,
  disabled,
  as = "input",
}: FormFieldProps) {
  const className = `p-3 rounded-xl border text-sm outline-none transition-all focus:ring-1 dark:bg-gray-700! dark:text-gray-200! disabled:opacity-60 w-full ${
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
