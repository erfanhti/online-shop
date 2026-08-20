"use client";

import { createPortal } from "react-dom";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { editUser, type UserActionState } from "@/actions/userActions";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import type { IUser } from "@/models/User";

type EditUserModalProps = Pick<IUser, "name" | "email" | "role"> & {
  userId: string;
};

const initialState: UserActionState = { success: false, message: "" };

const EditUserModal = ({ userId, name, email, role }: EditUserModalProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);

  const [state, formAction, isPending] = useActionState<
    UserActionState,
    FormData
  >(editUser, initialState);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (state?.success === true) {
      toast.success(state.message, { duration: 1500 });
      closeModal();
    } else if (state?.success === false && state?.message && state?.errors) {
      toast.error(state.message, { duration: 2000 });
    }
  }, [state]);

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("editUserId");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (!userId || !mounted) return null;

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
            ویرایش اطلاعات کاربر
          </h3>
        </div>

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="id" value={userId} />

          <div className="space-y-2">
            <label
              htmlFor="name"
              className={`text-sm font-semibold ${state?.errors ? "text-red-400" : "text-gray-600 dark:text-gray-300"} mr-1`}
            >
              {state?.errors ? state?.errors?.name : " نام و نام خانوادگی"}
            </label>
            <input
              name="name"
              id="name"
              type="text"
              defaultValue={name}
              className="w-full px-4 py-3 rounded-xl focus:ring-1 focus:ring-sky-500 outline-none transition-all dark:text-gray-300 dark:bg-gray-700!"
              placeholder="نام کاربر را وارد کنید..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 dark:text-gray-300 mr-1">
              ایمیل (غیرقابل تغییر)
            </label>
            <input
              name="email"
              type="email"
              value={email}
              readOnly
              className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 dark:text-gray-300 cursor-not-allowed outline-none dark:bg-gray-700! "
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 dark:text-gray-300 mr-1">
              نقش کاربری
            </label>
            <select
              name="role"
              defaultValue={role}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-sky-500 outline-none transition-all dark:bg-gray-700! dark:text-gray-300"
            >
              <option value="USER">کاربر عادی</option>
              <option value="ADMIN">مدیر سیستم (ادمین)</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-sky-700 hover:bg-sky-600 dark:hover:bg-sky-600/80 disabled:cursor-not-allowed text-white dark:text-gray-300 font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
            >
              {isPending ? (
                <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                "ثبت تغییرات"
              )}
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 dark:text-gray-300 dark:bg-gray-500 dark:hover:bg-gray-500/80 font-bold py-3 rounded-xl transition-all active:scale-95 cursor-pointer"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default EditUserModal;
