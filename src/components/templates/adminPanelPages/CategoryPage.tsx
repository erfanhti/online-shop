"use client";

import { CircleCheck, SquarePen } from "lucide-react";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import DeleteButton from "@/components/elements/DeleteButton";
import EditCategoryModal from "@/components/modules/modals/EditCategoryModal";
import CategoryForm from "./CategoryForm";

import type { ICategory } from "@/models/Category";


interface CategoryPageProps {
  categoryList: ICategory[];
  allCategories: ICategory[];
}

export default function CategoryPage({
  categoryList,
  allCategories,
}: CategoryPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /*
   * تغییر این key باعث remount شدن CategoryForm
   * و در نتیجه reset شدن useActionState می‌شود.
   */
  const [formKey, setFormKey] = useState(0);

  const setParam = (name: string, value: string) => {
    const params = new URLSearchParams(window.location.search);

    params.set(name, value);

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <div className="flex flex-col gap-8 bg-gray-50 dark:bg-gray-700 lg:flex-row">
      {/* Create Category */}
      <section className="w-full lg:w-1/3">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 shadow-lg dark:border-gray-800 dark:bg-gray-800">
          <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-300">
            <span className="h-7 w-2 rounded-full bg-sky-500" />
            ایجاد دسته‌بندی جدید
          </h2>

          <CategoryForm
            key={formKey}
            allCategories={allCategories}
            onSuccess={() => {
              setFormKey((key) => key + 1);
            }}
          />
        </div>
      </section>

      {/* Category Tree */}
      <section className="w-full lg:w-2/3">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-lg dark:border-gray-800 dark:bg-gray-800">
          <div className="border-b border-gray-100 bg-gray-50/50 p-6 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-300">
              <span className="h-7 w-2 rounded-full bg-sky-500" />
              ساختار دسته‌بندی‌ها
            </h2>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              مدیریت دسته‌های اصلی و زیرمجموعه‌ها
            </p>
          </div>

          {categoryList.length === 0 ? (
            <p className="p-10 text-center text-gray-400">
              هنوز هیچ دسته‌بندی ایجاد نشده است.
            </p>
          ) : (
            <CategoryTree
              categories={categoryList}
              onEdit={(id) => setParam("categoryId", id)}
              onDelete={(id) => setParam("deleteId", id)}
            />
          )}
        </div>
      </section>

      <ConfirmModal actionType="category" />

      {searchParams.get("categoryId") && (
        <EditCategoryModal
          categoryList={categoryList}
          allCategories={allCategories}
          key={searchParams.get("categoryId")}
        />
      )}
    </div>
  );
}

interface CategoryTreeProps {
  categories: ICategory[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

function CategoryTree({ categories, onEdit, onDelete }: CategoryTreeProps) {
  const childrenByParent = new Map<string, ICategory[]>();
  const roots: ICategory[] = [];

  categories.forEach((category) => {
    if (!category.parentId) {
      roots.push(category);
    } else {
      childrenByParent.set(category.parentId, [
        ...(childrenByParent.get(category.parentId) ?? []),
        category,
      ]);
    }
  });

  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      {roots.map((category) => (
        <CategoryTreeItem
          key={category._id}
          category={category}
          childrenByParent={childrenByParent}
          level={0}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

interface CategoryTreeItemProps extends Omit<CategoryTreeProps, "categories"> {
  category: ICategory;
  childrenByParent: Map<string, ICategory[]>;
  level: number;
}

function CategoryTreeItem({
  category,
  childrenByParent,
  level,
  onEdit,
  onDelete,
}: CategoryTreeItemProps) {
  const children = childrenByParent.get(category._id) ?? [];
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between p-4 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700/70">
        <div
          className="flex items-center gap-2"
          style={{ paddingRight: `${level * 24}px` }}
        >
          {children.length > 0 ? (
            <button
              type="button"
              onClick={() => setIsOpen((value) => !value)}
              className="w-6 cursor-pointer text-2xl text-gray-500"
            >
              {isOpen ? "−" : "+"}
            </button>
          ) : (
            <span className="w-6" />
          )}

          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sm font-bold text-sky-600 dark:bg-gray-700 dark:text-gray-300">
            {level === 0 ? <CircleCheck size={20} /> : "↳"}
          </span>

          <p className="font-medium text-gray-700 dark:text-gray-300">
            {category.name}
          </p>
        </div>

        <div className="flex items-center gap-2 [&_button]:cursor-pointer">
          <button
            type="button"
            onClick={() => onEdit(category._id)}
            className="rounded-lg p-1.5 text-sky-600 hover:bg-sky-100 dark:hover:bg-sky-700/60"
            title="ویرایش"
          >
            <SquarePen size={22} />
          </button>

          <DeleteButton onClick={() => onDelete(category._id)} />
        </div>
      </div>

      {isOpen &&
        children.map((child) => (
          <CategoryTreeItem
            key={child._id}
            category={child}
            childrenByParent={childrenByParent}
            level={level + 1}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
    </div>
  );
}

// "use client";

// import { CircleCheck, SquarePen } from "lucide-react";
// import { useActionState, useState } from "react";
// import { usePathname, useRouter, useSearchParams } from "next/navigation";
// import InputError from "@/components/elements/InputError";
// import ConfirmModal from "@/components/modules/modals/ConfirmModal";
// import DeleteButton from "@/components/elements/DeleteButton";
// import EditCategoryModal from "@/components/modules/modals/EditCategoryModal";
// import type { ICategory } from "@/models/Category";
// import {
//   addCategory,
//   type CategoryActionState,
// } from "@/actions/categoryActions";
// import { flattenCategoryOptions } from "@/utils/categoryTree";
// import { useActionToast } from "@/hooks/useActionToast";

// interface CategoryPageProps {
//   categoryList: ICategory[];
//   allCategories: ICategory[];
// }
// const initialState: CategoryActionState = {
//   success: false,
//   message: "",
//   errors: {},
//   existCategory: false,
// };

// export default function CategoryPage({
//   categoryList,
//   allCategories,
// }: CategoryPageProps) {
//   const router = useRouter();
//   const pathname = usePathname();
//   const searchParams = useSearchParams();
//   const [state, formAction, isPending] = useActionState(
//     addCategory,
//     initialState,
//   );

//   useActionToast(state);

//   const setParam = (name: string, value: string) => {
//     const params = new URLSearchParams(window.location.search);
//     params.set(name, value);
//     router.replace(`${pathname}?${params.toString()}`, { scroll: false });
//   };

//   return (
//     <div className="flex flex-col gap-8 bg-gray-50 dark:bg-gray-700 lg:flex-row">
//       <section className="w-full lg:w-1/3">
//         <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 shadow-lg dark:border-gray-800 dark:bg-gray-800">
//           <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-300">
//             <span className="h-7 w-2 rounded-full bg-sky-500" /> ایجاد دسته‌بندی
//             جدید
//           </h2>
//           <form action={formAction} className="flex flex-col gap-4">
//             <div className="flex flex-col gap-2">
//               <label
//                 htmlFor="name"
//                 className="text-sm font-medium text-gray-700 dark:text-gray-300"
//               >
//                 نام دسته‌بندی
//               </label>
//               <input
//                 id="name"
//                 name="name"
//                 type="text"
//                 placeholder="مثلاً: لوازم دیجیتال"
//                 className="w-full rounded-xl border p-3 outline-none focus:ring-1 focus:ring-sky-500 dark:bg-gray-700!"
//               />
//               <InputError error={state.errors?.name} />
//             </div>
//             <div className="flex flex-col gap-2">
//               <label
//                 htmlFor="parentId"
//                 className="text-sm font-medium text-gray-700 dark:text-gray-300"
//               >
//                 دسته والد{" "}
//                 <span className="text-xs text-gray-400">(اختیاری)</span>
//               </label>
//               <select
//                 id="parentId"
//                 name="parentId"
//                 defaultValue=""
//                 className="w-full rounded-xl border p-3 outline-none focus:ring-1 focus:ring-sky-500 dark:bg-gray-700!"
//               >
//                 <option value="">بدون دسته والد (دسته اصلی)</option>
//                 {flattenCategoryOptions(allCategories).map(
//                   ({ category, level }) => (
//                     <option key={category._id} value={category._id}>
//                       {"— ".repeat(level)}
//                       {category.name}
//                     </option>
//                   ),
//                 )}
//               </select>
//             </div>
//             <button
//               type="submit"
//               disabled={isPending}
//               className="w-full rounded-xl bg-sky-700 py-3 font-bold text-white transition hover:bg-sky-600 disabled:bg-gray-500"
//             >
//               {isPending ? "در حال ارسال اطلاعات" : "ثبت دسته‌بندی"}
//             </button>
//             {state.existCategory && (
//               <p className="rounded-lg border border-red-100 bg-red-50 p-2 text-center text-red-500">
//                 {state.message}
//               </p>
//             )}
//           </form>
//         </div>
//       </section>
//       <section className="w-full lg:w-2/3">
//         <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-lg dark:border-gray-800 dark:bg-gray-800">
//           <div className="border-b border-gray-100 bg-gray-50/50 p-6 dark:border-gray-700 dark:bg-gray-800">
//             <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-gray-800 dark:text-gray-300">
//               <span className="h-7 w-2 rounded-full bg-sky-500" /> ساختار
//               دسته‌بندی‌ها
//             </h2>
//             <p className="text-xs text-gray-500 dark:text-gray-400">
//               مدیریت دسته‌های اصلی و زیرمجموعه‌ها
//             </p>
//           </div>
//           {categoryList.length === 0 ? (
//             <p className="p-10 text-center text-gray-400">
//               هنوز هیچ دسته‌بندی ایجاد نشده است.
//             </p>
//           ) : (
//             <CategoryTree
//               categories={categoryList}
//               onEdit={(id) => setParam("categoryId", id)}
//               onDelete={(id) => setParam("deleteId", id)}
//             />
//           )}
//         </div>
//       </section>
//       <ConfirmModal actionType="category" />
//       {searchParams.get("categoryId") && (
//         <EditCategoryModal
//           categoryList={categoryList}
//           allCategories={allCategories}
//           key={searchParams.get("categoryId")}
//         />
//       )}
//     </div>
//   );
// }

// interface CategoryTreeProps {
//   categories: ICategory[];
//   onEdit: (id: string) => void;
//   onDelete: (id: string) => void;
// }

// function CategoryTree({ categories, onEdit, onDelete }: CategoryTreeProps) {
//   const childrenByParent = new Map<string, ICategory[]>();
//   const roots: ICategory[] = [];
//   categories.forEach((category) => {
//     if (!category.parentId) roots.push(category);
//     else
//       childrenByParent.set(category.parentId, [
//         ...(childrenByParent.get(category.parentId) ?? []),
//         category,
//       ]);
//   });
//   return (
//     <div className="divide-y divide-gray-100 dark:divide-gray-700">
//       {roots.map((category) => (
//         <CategoryTreeItem
//           key={category._id}
//           category={category}
//           childrenByParent={childrenByParent}
//           level={0}
//           onEdit={onEdit}
//           onDelete={onDelete}
//         />
//       ))}
//     </div>
//   );
// }
// interface CategoryTreeItemProps extends Omit<CategoryTreeProps, "categories"> {
//   category: ICategory;
//   childrenByParent: Map<string, ICategory[]>;
//   level: number;
// }
// function CategoryTreeItem({
//   category,
//   childrenByParent,
//   level,
//   onEdit,
//   onDelete,
// }: CategoryTreeItemProps) {
//   const children = childrenByParent.get(category._id) ?? [];
//   const [isOpen, setIsOpen] = useState(false);
//   return (
//     <div>
//       <div className="flex items-center justify-between p-4 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700/70">
//         <div
//           className="flex items-center gap-2"
//           style={{ paddingRight: `${level * 24}px` }}
//         >
//           {children.length > 0 ? (
//             <button
//               type="button"
//               onClick={() => setIsOpen((value) => !value)}
//               className="w-6 cursor-pointer text-2xl text-gray-500"
//             >
//               {isOpen ? "−" : "+"}
//             </button>
//           ) : (
//             <span className="w-6" />
//           )}
//           <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sm font-bold text-sky-600 dark:bg-gray-700 dark:text-gray-300">
//             {level === 0 ? <CircleCheck size={20} /> : "↳"}
//           </span>
//           <p className="font-medium text-gray-700 dark:text-gray-300">
//             {category.name}
//           </p>
//         </div>
//         <div className="flex items-center gap-2 [&_button]:cursor-pointer">
//           <button
//             type="button"
//             onClick={() => onEdit(category._id)}
//             className="rounded-lg p-1.5 text-sky-600 hover:bg-sky-100 dark:hover:bg-sky-700/60"
//             title="ویرایش"
//           >
//             <SquarePen size={22} />
//           </button>
//           <DeleteButton onClick={() => onDelete(category._id)} />
//         </div>
//       </div>
//       {isOpen &&
//         children.map((child) => (
//           <CategoryTreeItem
//             key={child._id}
//             category={child}
//             childrenByParent={childrenByParent}
//             level={level + 1}
//             onEdit={onEdit}
//             onDelete={onDelete}
//           />
//         ))}
//     </div>
//   );
// }
