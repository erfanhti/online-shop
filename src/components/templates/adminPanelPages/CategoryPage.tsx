"use client";

import toast from "react-hot-toast";
import InputError from "@/components/elements/InputError";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import Pagination from "@/components/modules/Pagination";
import EditCategoryModal from "@/components/modules/modals/EditCategoryModal";
import DeleteButton from "@/components/elements/DeleteButton";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import { e2p } from "@/utils/replaceNumbers";
import { SquarePen } from "lucide-react";
import type { ICategory } from "@/models/Category";
import {
  addCategory,
  type CategoryActionState,
} from "@/actions/categoryActions";

interface CategoryPageProps {
  categoryList: ICategory[];
  currentPage: number;
  totalPages: number;
  totalCategories?: number;
}

const initialState: CategoryActionState = {
  success: false,
  message: "",
  errors: {},
  existCategory: false,
};

function CategoryPage({
  categoryList,
  currentPage,
  totalPages,
}: CategoryPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [state, formAction, isPending] = useActionState<
    CategoryActionState,
    FormData
  >(addCategory, initialState);

  useEffect(() => {
    if (state.success === true && state.message) {
      toast.success(state.message, { duration: 2000 });
    } else if (state.success === false && state.message)
      toast.error(state.message, { duration: 2000 });
  }, [state]);

  const deleteCategoryHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const editCategoryHandler = (id: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("categoryId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 bg-gray-50 dark:bg-gray-700">
      {/* بخش فرم ایجاد دسته بندی */}
      <div className="w-full lg:w-1/3">
        <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-300 mb-6 flex items-center gap-2">
            <span className="w-2 h-7 bg-sky-500 rounded-full"></span>
            ایجاد دسته‌بندی جدید
          </h2>
          <form action={formAction} className="flex flex-col gap-4">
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
                placeholder="مثلاً: لوازم دیجیتال"
                className="w-full p-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all text-md border dark:bg-gray-700!"
              />
              <InputError error={state?.errors?.name} />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-sky-700 hover:bg-sky-600 disabled:bg-gray-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
            >
              {isPending ? (
                <>
                  <span>در حال ارسال اطلاعات</span>
                  <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                </>
              ) : (
                "ثبت دسته‌بندی"
              )}
            </button>

            {state.existCategory && (
              <p className="text-md text-center text-red-500 bg-red-50 p-2 rounded-lg border border-red-100">
                {state.message}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* بخش لیست دسته بندی ها */}
      <div className="w-full lg:w-2/3 ">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-300 mb-6 flex items-center gap-2">
              <span className="w-2 h-7 bg-sky-500 rounded-full"></span>
              لیست دسته‌بندی‌ها
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              مدیریت و حذف دسته‌بندی‌های موجود
            </p>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-fit overflow-y-auto">
            {categoryList.length < 1 ? (
              <div className="p-10 text-center">
                <p className="text-gray-400 dark:text-gray-300 italic">
                  هنوز هیچ دسته‌بندی ایجاد نشده است!
                </p>
              </div>
            ) : (
              categoryList.map((category, index) => (
                <div
                  key={category._id}
                  className="flex items-center justify-between p-4 bg-transparent hover:bg-gray-100 dark:bg-transparent dark:hover:bg-gray-700/70 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-sky-50 dark:bg-gray-700 text-sky-600 dark:text-gray-300 rounded-lg flex items-center justify-center font-bold text-md">
                      <span>{e2p(index + 1 + (currentPage - 1) * 8)}</span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-medium group-hover:text-gray-900 dark:group-hover:text-gray-300 transition-colors">
                      {category.name}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 [&_button]:cursor-pointer">
                    <button
                      onClick={() => editCategoryHandler(category._id)}
                      className="p-1.5 text-sky-600 dark:hover:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-700/60 rounded-lg transition-colors"
                      title="ویرایش"
                    >
                      <SquarePen size={22} />
                    </button>
                    <DeleteButton
                      onClick={() => deleteCategoryHandler(category._id)}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {totalPages > 1 && (
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        )}
      </div>
      {categoryList && <ConfirmModal actionType="category" />}
      {categoryList && searchParams.get("categoryId") && (
        <EditCategoryModal
          categoryList={categoryList}
          key={searchParams.get("categoryId")}
        />
      )}
    </div>
  );
}

export default CategoryPage;
