"use client";

import { useActionState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { User, Lock, Save } from "lucide-react";
import toast from "react-hot-toast";
import { e2p } from "@/utils/replaceNumbers";
import type { IUser } from "@/models/User";
import {
  updateProfile,
  updatePassword,
  type ProfileActionState,
  type PasswordActionState,
} from "@/actions/profileActions";

interface ProfilePageProps {
  user: IUser;
}

const initialProfileState: ProfileActionState = {
  success: false,
  message: "",
  errors: {},
  updatedEmail: "",
  updatedName: "",
};

const initialPasswordState: PasswordActionState = {
  success: false,
  message: "",
  errors: {},
};

export default function ProfilePage({ user }: ProfilePageProps) {
  const { update } = useSession();

  const [profileState, profileAction, isProfilePending] = useActionState<
    ProfileActionState,
    FormData
  >(updateProfile, initialProfileState);

  const [passwordState, passwordAction, isPasswordPending] = useActionState<
    PasswordActionState,
    FormData
  >(updatePassword, initialPasswordState);

  useEffect(() => {
    if (profileState.success === true && profileState.message) {
      toast.success(profileState.message);
      // آپدیت session بدون نیاز به refresh صفحه
      update({
        name: profileState.updatedName,
        email: profileState.updatedEmail,
      });
    } else if (profileState.success === false && profileState.message) {
      toast.error(profileState.message);
    }
  }, [profileState]);

  useEffect(() => {
    if (passwordState.success === true && passwordState.message)
      toast.success(passwordState.message);
    else if (passwordState.success === false && passwordState.message)
      toast.error(passwordState.message);
  }, [passwordState]);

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
          />
          <Field
            label="کد ملی"
            name="nationalCode"
            type="text"
            defaultValue={user.nationalCode}
            error={profileState?.errors?.nationalCode?.[0]}
            disabled={isProfilePending}
          />
          <Field
            label="استان"
            name="province"
            type="text"
            defaultValue={user.province}
            error={profileState?.errors?.province?.[0]}
            disabled={isProfilePending}
          />
          <Field
            label="شهرستان"
            name="city"
            type="text"
            defaultValue={user.city}
            error={profileState?.errors?.city?.[0]}
            disabled={isProfilePending}
          />
          <Field
            label="شماره تلفن"
            name="phoneNumber"
            type="tel"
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
              className="p-3 rounded-xl border border-gray-200 dark:border-gray-600! dark:bg-gray-700! dark:text-gray-200"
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
}

function Field({
  label,
  name,
  type,
  defaultValue,
  error,
  disabled,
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
        className={`p-3 rounded-xl border text-sm outline-none transition-all focus:ring-1 dark:bg-gray-700! dark:text-gray-200! disabled:opacity-60 ${
          error
            ? "border-red-400 focus:ring-red-400"
            : "border-gray-200 dark:border-gray-600 focus:ring-sky-500 focus:border-sky-500"
        }`}
      />
    </div>
  );
}
