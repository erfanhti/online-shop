"use client";

import InputError from "@/components/elements/InputError";
import toast from "react-hot-toast";
import { Loader2, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  type CategoryActionState,
  editCategory,
} from "@/actions/categoryActions";
import type { ICategory } from "@/models/Category";
import { flattenCategoryOptions } from "@/utils/categoryTree";

interface EditCategoryModalProps {
  categoryList: ICategory[];
  allCategories: ICategory[];
}

const initialState: CategoryActionState = { success: false, message: "" };

function EditCategoryModal({ categoryList, allCategories }: EditCategoryModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mounted, setMounted] = useState(false);

  const [state, formAction, isPending] = useActionState<
    CategoryActionState,
    FormData
  >(editCategory, initialState);

  const categoryId = searchParams.get("categoryId");

  const category = categoryList?.find((i) => i._id === categoryId);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (state.success === true&& state.message) {
      toast.success(state.message, { duration: 1500 });
      closeModal();
    } else if (state.success === false && state.message) {
      toast.error(state.message, { duration: 2000 });
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("categoryId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!categoryId || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={closeModal}
      ></div>

      <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
        <button
          onClick={closeModal}
          disabled={isPending}
          className="absolute top-4 left-4 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer disabled:opacity-50"
        >
          <X size={20} />
        </button>
        <div className="flex items-center gap-3 mb-6">
          <span className="w-2 h-7 bg-sky-600 rounded-full"></span>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-300">
            ویرایش اطلاعات دسته بندی
          </h3>
        </div>

        <form action={formAction}>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="name"
              className="text-sm font-medium text-gray-700 dark:text-gray-300 "
            >
              نام دسته‌بندی
            </label>
            <input
              type="text"
              name="name"
              id="name"
              defaultValue={category?.name}
              placeholder="مثلاً: لوازم دیجیتال"
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            />
          <InputError error={state?.errors?.name} />
          </div>
          <div className="flex flex-col gap-2 mt-4">
            <label htmlFor="parentId" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              دسته والد <span className="text-xs text-gray-400">(اختیاری)</span>
            </label>
            <select
              name="parentId"
              id="parentId"
              defaultValue={category?.parentId ?? ""}
              className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
            >
              <option value="">بدون دسته والد (دسته اصلی)</option>
              {flattenCategoryOptions(allCategories, categoryId ?? undefined).map(
                ({ category: item, level }) => (
                  <option key={item._id} value={item._id}>
                    {"— ".repeat(level)}{item.name}
                  </option>
                ),
              )}
            </select>
          </div>
          <input type="hidden" name="id" value={categoryId} />

          <div className="flex gap-3 mt-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-sky-700 hover:bg-sky-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition active:scale-95 cursor-pointer shadow-lg  dark:shadow-none"
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  در حال لغو...
                </>
              ) : (
                "ویرایش دسته بندی"
              )}
            </button>
            <button
              onClick={closeModal}
              type="button"
              disabled={isPending}
              className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-bold rounded-xl transition active:scale-95 cursor-pointer disabled:opacity-50"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default EditCategoryModal;
