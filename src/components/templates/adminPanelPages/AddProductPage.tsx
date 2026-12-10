"use client";

import InputList from "@/components/modules/adminPanel/InputList";
import InputText from "@/components/modules/adminPanel/InputText";
import SpecList from "@/components/modules/adminPanel/SpecList";
import InputError from "@/components/elements/InputError";
import { addProduct, type ProductActionState } from "@/actions/productActions";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import type { ICategory } from "@/models/Category";
import { useActionToast } from "@/hooks/useActionToast";

interface AddProductPageProps {
  categoryList: ICategory[];
}

interface SpecRow {
  id: string;
  key: string;
  value: string;
}
interface ImageLink {
  id: string;
  url: string;
}

const initialState: ProductActionState = {
  success: false,
  message: "",
  errors: {},
  actionId: null,
};

function AddProductPage({ categoryList }: AddProductPageProps) {
  const [state, formAction, isPending] = useActionState<
    ProductActionState,
    FormData
  >(addProduct, initialState);
  const router = useRouter();
  const [specRows, setSpecRows] = useState<SpecRow[]>([
    { id: uuidv4(), key: "", value: "" },
  ]);
  const [imageLinks, setImageLinks] = useState<ImageLink[]>([
    { id: uuidv4(), url: "" },
  ]);

  useActionToast(state, 1500);
  useEffect(() => {
    if (state.success && state.message) {
      const timer = setTimeout(() => router.push("/panel/products"), 1600);
      return () => clearTimeout(timer);
    }
  }, [state, router]);

  return (
    <div className="max-w-5xl mx-auto min-h-screen">
      <div className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50/50 dark:bg-gray-800 p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-2xl font-black text-gray-800 dark:text-gray-300 flex items-center gap-3">
            <span className="w-2 h-8 bg-sky-600 rounded-full"></span>
            افزودن محصول جدید
          </h2>
          <p className="text-gray-500 dark:text-gray-300  text-sm mt-1">
            اطلاعات محصول را با دقت وارد نمایید.
          </p>
        </div>

        <form action={formAction} className="p-8 space-y-10">
          {/* بخش اول: اطلاعات اصلی */}
          <section className="space-y-6">
            <h3 className="text-lg font-bold text-sky-700 dark:text-sky-500 flex items-center gap-2">
              مشخصات کلی
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <InputText
                  name="name"
                  type="text"
                  id="name"
                  placeholder="مثلاً: گوشی سامسونگ S24"
                  label="عنوان محصول"
                />
                <InputError error={state?.errors?.name} />
              </div>

              <div className="space-y-2">
                <InputText
                  type="select"
                  name="category"
                  categoryList={categoryList}
                  label="دسته بندی"
                  id="category"
                />

                <InputError error={state?.errors?.category} />
              </div>

              <div className="md:col-span-2 space-y-2">
                <InputText
                  type="textarea"
                  name="description"
                  rows={3}
                  id="description"
                  placeholder="توضیحات کامل محصول..."
                  label="توضیحات"
                />
                <InputError error={state?.errors?.description} />
              </div>
            </div>
          </section>

          <hr className="border-gray-100 dark:border-gray-700" />

          {/* بخش دوم: قیمت و انبار */}
          <section className="space-y-6">
            <h3 className="text-lg font-bold text-sky-700 dark:text-sky-500  flex items-center gap-2">
              قیمت و موجودی
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <InputText
                  type="number"
                  name="price"
                  label="قیمت اصلی (تومان)"
                  placeholder="قیمت به تومان"
                  id="price"
                />
                <InputError error={state?.errors?.price} />
              </div>
              <div>
                <InputText
                  type="text"
                  name="brand"
                  id="brand"
                  label="برند"
                  placeholder="برند محصول"
                />
                <InputError error={state?.errors?.brand} />
              </div>

              <div>
                <InputText
                  type="number"
                  name="stock"
                  id="stock"
                  label="تعداد موجودی"
                  placeholder="تعداد موجود از این محصول"
                />
                <InputError error={state?.errors?.stock} />
              </div>
              <div>
                <InputText
                  type="number"
                  name="discount"
                  label="درصد تخفیف"
                  placeholder="قیمت با تخفیف"
                  id="discount"
                />
                <InputError error={state?.errors?.discount} />
              </div>
              <div>
                <InputText
                  type="select"
                  name="discountDurationHours"
                  label="مدت اعتبار تخفیف"
                  id="discountDurationHours"
                  defaultValue={0}
                />
                <InputError error={state?.errors?.discountDurationHours} />
              </div>
              <div>
                <InputText
                  type="select"
                  name="isActive"
                  label="وضعیت نمایش"
                  id="isActive"
                />
                <InputError error={state?.errors?.isActive} />
              </div>
            </div>
          </section>

          <hr className="border-gray-100 dark:border-gray-700" />

          {/* بخش سوم: رسانه و ویژگی‌ها */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
              <InputList
                imageLinks={imageLinks}
                setImageLinks={setImageLinks}
              />
              <InputError error={state?.errors?.images} />
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
              <SpecList specRows={specRows} setSpecRows={setSpecRows} />
              <InputError error={state?.errors?.specs} />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-sky-600 hover:bg-sky-700 disabled:bg-gray-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg  active:scale-95 flex items-center justify-center cursor-pointer"
          >
            {isPending ? (
              <>
                <span>در حال ارسال اطلاعات</span>
                <span className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
              </>
            ) : (
              "ثبت و انتشار محصول"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProductPage;
