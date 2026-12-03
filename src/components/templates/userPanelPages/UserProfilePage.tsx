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
import { IRAN_PROVINCES } from "@/data/iranLocations";
import PhoneNumberInput from "@/components/elements/PhoneNumberInput";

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-full">
      {/* اطلاعات پروفایل */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold dark:text-gray-200 flex items-center gap-2 mb-6">
          <User className="w-6 h-6 text-sky-600" />
          اطلاعات شخصی
        </h2>

        <form action={profileAction} className="space-y-4">
          <Field
            label="نام و نام‌خانوادگی"
            name="name"
            type="text"
            defaultValue={user.name}
            error={profileState?.errors?.name?.[0]}
            disabled={isProfilePending}
          />
          <Field
            label="ایمیل"
            name="email"
            type="email"
            defaultValue={user.email}
            error={profileState?.errors?.email?.[0]}
            disabled={isProfilePending}
            required
            autoComplete="email"
          />
          <Field
            label="کد ملی"
            name="nationalCode"
            type="text"
            defaultValue={user.nationalCode}
            error={profileState?.errors?.nationalCode?.[0]}
            disabled={isProfilePending}
            inputMode="numeric"
            maxLength={10}
            pattern="[0-9]{10}"
            onChange={keepDigitsOnly}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LocationSelect
              label="استان"
              name="province"
              value={province}
              options={IRAN_PROVINCES.map((item) => item.name)}
              error={profileState?.errors?.province?.[0]}
              disabled={isProfilePending}
              onChange={(value) => {
                setProvince(value);
                setCity("");
              }}
            />
            <LocationSelect
              label="شهرستان"
              name="city"
              value={city}
              options={cities}
              error={profileState?.errors?.city?.[0]}
              disabled={isProfilePending || !province}
              onChange={setCity}
            />
          </div>
          <PhoneNumberInput
            defaultValue={user.phoneNumber}
            error={profileState?.errors?.phoneNumber?.[0]}
            disabled={isProfilePending}
          />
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
          <Field
            label="رمز عبور فعلی"
            name="currentPassword"
            type="password"
            error={passwordState?.errors?.currentPassword?.[0]}
            disabled={isPasswordPending}
          />
          <Field
            label="رمز عبور جدید"
            name="newPassword"
            type="password"
            error={passwordState?.errors?.newPassword?.[0]}
            disabled={isPasswordPending}
          />
          <Field
            label="تکرار رمز عبور جدید"
            name="confirmPassword"
            type="password"
            error={passwordState?.errors?.confirmPassword?.[0]}
            disabled={isPasswordPending}
          />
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
  error?: string;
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
  error?: string;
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
        className="w-full disabled:opacity-60"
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
        className="w-full"
      />
    </div>
  );
}

function keepDigitsOnly(event: ChangeEvent<HTMLInputElement>) {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
}

