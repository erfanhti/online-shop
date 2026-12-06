"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { useSession } from "next-auth/react";
import { User, Lock, Save } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import type { IUser } from "@/models/User";
import {
  updateProfile,
  updatePassword,
  type ProfileActionState,
  type PasswordActionState,
} from "@/actions/profileActions";
import { useActionToast } from "@/hooks/useActionToast";
import toast from "react-hot-toast";
import { IRAN_PROVINCES } from "@/data/iranLocations";
import PhoneNumberInput from "@/components/elements/PhoneNumberInput";
import InputError from "@/components/elements/InputError";

interface ProfilePageProps {
  user: IUser;
}

const initialProfileState: ProfileActionState = {
  success: false,
  message: "",
  errors: {},
  updatedEmail: "",
  updatedName: "",
  actionId: null,
};

const initialPasswordState: PasswordActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

export default function ProfilePage({ user }: ProfilePageProps) {
  const { update } = useSession();
  const [province, setProvince] = useState(user.province ?? "");
  const [city, setCity] = useState(user.city ?? "");
  const cities =
    IRAN_PROVINCES.find((item) => item.name === province)?.cities ?? [];

  const [profileState, profileAction, isProfilePending] = useActionState<
    ProfileActionState,
    FormData
  >(updateProfile, initialProfileState);

  const [passwordState, passwordAction, isPasswordPending] = useActionState<
    PasswordActionState,
    FormData
  >(updatePassword, initialPasswordState);

  useActionToast(profileState);
  useActionToast(passwordState);

  useEffect(() => {
    if (profileState.success === true && profileState.message) {
      // آپدیت session بدون نیاز به refresh صفحه
      update({
        name: profileState.updatedName,
        email: profileState.updatedEmail,
      });
    }
  }, [profileState]);

  const handleProfileSubmit = (formData: FormData) => {
    const normalizePhone = (value: string) => {
      const digits = value.replace(/\D/g, "");
      const nationalNumber = digits.startsWith("98") ? digits.slice(2) : digits;
      return nationalNumber.startsWith("0")
        ? nationalNumber
        : `0${nationalNumber}`;
    };

    const isUnchanged =
      String(formData.get("name") ?? "").trim() === (user.name ?? "").trim() &&
      String(formData.get("email") ?? "")
        .trim()
        .toLowerCase() === (user.email ?? "").trim().toLowerCase() &&
      String(formData.get("nationalCode") ?? "").trim() ===
        (user.nationalCode ?? "").trim() &&
      String(formData.get("province") ?? "").trim() ===
        (user.province ?? "").trim() &&
      String(formData.get("city") ?? "").trim() === (user.city ?? "").trim() &&
      normalizePhone(String(formData.get("phoneNumber") ?? "")) ===
        normalizePhone(user.phoneNumber ?? "") &&
      String(formData.get("gender") ?? "") === (user.gender ?? "");

    if (isUnchanged) {
      toast.error("تغییری در اطلاعات پروفایل ایجاد نشده است");
      return;
    }

    profileAction(formData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-full">
      {/* اطلاعات پروفایل */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold dark:text-gray-200 flex items-center gap-2 mb-6">
          <User className="w-6 h-6 text-sky-600" />
          اطلاعات شخصی
        </h2>

        <form action={handleProfileSubmit} className="space-y-4">
          <div className="space-y-2">
            <Field
              label="نام و نام‌خانوادگی"
              name="name"
              type="text"
              defaultValue={user.name}
              error={Boolean(profileState?.errors?.name?.length)}
              disabled={isProfilePending}
            />
            <InputError error={profileState?.errors?.name} />
          </div>
          <div className="space-y-2">
            <Field
              label="ایمیل"
              name="email"
              type="email"
              defaultValue={user.email}
              error={Boolean(profileState?.errors?.email?.length)}
              disabled={isProfilePending}
              required
              autoComplete="email"
            />
            <InputError error={profileState?.errors?.email} />
          </div>
          <div className="space-y-2">
            <Field
              label="کد ملی"
              name="nationalCode"
              type="text"
              defaultValue={user.nationalCode}
              error={Boolean(profileState?.errors?.nationalCode?.length)}
              disabled={isProfilePending}
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              onChange={keepDigitsOnly}
            />
            <InputError error={profileState?.errors?.nationalCode} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <LocationSelect
                label="استان"
                name="province"
                value={province}
                options={IRAN_PROVINCES.map((item) => item.name)}
                error={Boolean(profileState?.errors?.province?.length)}
                disabled={isProfilePending}
                onChange={(value) => {
                  setProvince(value);
                  setCity("");
                }}
              />
              <InputError error={profileState?.errors?.province} />
            </div>
            <div className="space-y-2">
              <LocationSelect
                label="شهرستان"
                name="city"
                value={city}
                options={cities}
                error={Boolean(profileState?.errors?.city?.length)}
                disabled={isProfilePending || !province}
                onChange={setCity}
              />
              <InputError error={profileState?.errors?.city} />
            </div>
          </div>
          <div className="space-y-2">
            <PhoneNumberInput
              defaultValue={user.phoneNumber}
              error={Boolean(profileState?.errors?.phoneNumber?.length)}
              disabled={isProfilePending}
            />
            <InputError error={profileState?.errors?.phoneNumber} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="gender"
              className="text-sm font-medium text-gray-600 dark:text-gray-400"
            >
              جنسیت
            </label>
            <select
              id="gender"
              name="gender"
              defaultValue={user?.gender ?? ""}
              disabled={isProfilePending}
            >
              <option value="">انتخاب نشده</option>
              <option value="male">مرد</option>
              <option value="female">زن</option>
              <option value="other">سایر</option>
            </select>
          </div>
          <div className="text-xs text-gray-400 pt-1">
            عضو از: {e2p(new Date(user.createdAt).toLocaleDateString("fa-IR"))}
          </div>
          <button
            type="submit"
            disabled={isProfilePending}
            className="flex items-center gap-2 px-6 py-2.5 bg-sky-700 hover:bg-sky-600 text-white rounded-xl text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isProfilePending ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>
        </form>
      </div>

      {/* تغییر رمز عبور */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold dark:text-gray-200 flex items-center gap-2 mb-6">
          <Lock className="w-6 h-6 text-orange-500" />
          تغییر رمز عبور
        </h2>

        <form action={passwordAction} className="space-y-4">
          <div className="space-y-2">
            <Field
              label="رمز عبور فعلی"
              name="currentPassword"
              type="password"
              error={Boolean(passwordState?.errors?.currentPassword?.length)}
              disabled={isPasswordPending}
            />
            <InputError error={passwordState?.errors?.currentPassword} />
          </div>
          <div className="space-y-2">
            <Field
              label="رمز عبور جدید"
              name="newPassword"
              type="password"
              error={Boolean(passwordState?.errors?.newPassword?.length)}
              disabled={isPasswordPending}
            />
            <InputError error={passwordState?.errors?.newPassword} />
          </div>
          <div className="space-y-2">
            <Field
              label="تکرار رمز عبور جدید"
              name="confirmPassword"
              type="password"
              error={Boolean(passwordState?.errors?.confirmPassword?.length)}
              disabled={isPasswordPending}
            />
            <InputError error={passwordState?.errors?.confirmPassword} />
          </div>
          <button
            type="submit"
            disabled={isPasswordPending}
            className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {isPasswordPending ? "در حال تغییر..." : "تغییر رمز عبور"}
          </button>
        </form>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type: string;
  defaultValue?: string;
  error?: boolean;
  disabled: boolean;
  required?: boolean;
  inputMode?: "text" | "numeric" | "tel" | "email";
  maxLength?: number;
  pattern?: string;
  autoComplete?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

interface LocationSelectProps {
  label: string;
  name: string;
  value: string;
  options: readonly string[];
  error?: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}

function LocationSelect({
  label,
  name,
  value,
  options,
  error,
  disabled,
  onChange,
}: LocationSelectProps) {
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
        aria-invalid={error}
        className={`w-full disabled:opacity-60 ${error ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""}`}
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

function Field({
  label,
  name,
  type,
  defaultValue,
  error,
  disabled,
  required,
  inputMode,
  maxLength,
  pattern,
  autoComplete,
  onChange,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={name}
        className={`text-sm font-medium ${error ? "text-red-500" : "text-gray-600 dark:text-gray-400"}`}
      >
        {error || label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        required={required}
        inputMode={inputMode}
        maxLength={maxLength}
        pattern={pattern}
        autoComplete={autoComplete}
        onChange={onChange}
        aria-invalid={error}
        className={`w-full ${error ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""}`}
      />
    </div>
  );
}

function keepDigitsOnly(event: ChangeEvent<HTMLInputElement>) {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
}
