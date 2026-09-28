"use client";

import { useActionState, useEffect } from "react";

import InputError from "@/components/elements/InputError";
import type { ICategory } from "@/models/Category";

import {
  addCategory,
  type CategoryActionState,
} from "@/actions/categoryActions";

import { flattenCategoryOptions } from "@/utils/categoryTree";
import { useActionToast } from "@/hooks/useActionToast";

interface CategoryFormProps {
  allCategories: ICategory[];
  onSuccess: () => void;
}

const initialState: CategoryActionState = {
  success: false,
  message: "",
  errors: {},
  existCategory: false,
  actionId: null,
};

export default function CategoryForm({
  allCategories,
  onSuccess,
}: CategoryFormProps) {
  const [state, formAction, isPending] = useActionState(
    addCategory,
    initialState,
  );

  useActionToast(state);

  /*
   * بعد از موفقیت:
   *
   * CategoryPage
   *      ↓
   * تغییر key
   *      ↓
   * CategoryForm remount
   *      ↓
   * useActionState = initialState
   */
  useEffect(() => {
    if (!state.success || !state.actionId) {
      return;
    }

    onSuccess();
  }, [state.success, state.actionId, onSuccess]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <label
          htmlFor="name"
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          نام دسته‌بندی
        </label>

        <input
          id="name"
          name="name"
          type="text"
          placeholder="مثلاً: لوازم دیجیتال"
          className="w-full rounded-xl border p-3 outline-none focus:ring-1 focus:ring-sky-500 dark:bg-gray-700!"
        />

        <InputError error={state.errors?.name} />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="parentId"
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          دسته والد{" "}
          <span className="text-xs text-gray-400">
            (اختیاری)
          </span>
        </label>

        <select
          id="parentId"
          name="parentId"
          defaultValue=""
          className="w-full rounded-xl border p-3 outline-none focus:ring-1 focus:ring-sky-500 dark:bg-gray-700!"
        >
          <option value="">
            بدون دسته والد (دسته اصلی)
          </option>

          {flattenCategoryOptions(allCategories).map(
            ({ category, level }) => (
              <option
                key={category._id}
                value={category._id}
              >
                {"— ".repeat(level)}
                {category.name}
              </option>
            ),
          )}
        </select>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full mt-2 rounded-xl bg-sky-700 py-3 font-bold text-white transition hover:bg-sky-600 disabled:bg-gray-500 cursor-pointer disabled:cursor-not-allowed"
      >
        {isPending
          ? "در حال ارسال اطلاعات"
          : "ثبت دسته‌بندی"}
      </button>

      {state.existCategory && (
        <p className="rounded-lg border border-red-100 bg-red-50 p-2 text-center text-red-500">
          {state.message}
        </p>
      )}
    </form>
  );
}