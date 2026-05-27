//@ts-nocheck
import Image from "next/image";
import ProductActionSidebar from "@/components/modules/ProductActionSidebar";
import { ImageIcon } from "lucide-react";

function HomeProductDetail({ product, initialInCart }) {
  return (
    <div className="container mx-auto max-w-10xl">
      {/* Breadcrumb (مسیر راهنما) */}
      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        خانه / محصولات / {product.category.name} /{" "}
        <span className="text-gray-800 dark:text-white font-medium">
          {product.name}
        </span>
      </nav>

      {/* گرید اصلی: اختصاص ۳/۴ فضا به جزئیات و ۱/۴ به سایدبار */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* بخش اطلاعات محصول (راست/وسط) */}
        <div className="md:col-span-8 lg:col-span-9 space-y-8">
          {/* بخش بالا: تصویر و عنوان */}
          <div className="flex flex-col md:flex-row gap-8 bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800">
            {/* تصویر محصول */}
            <div className="w-full grid place-items-center md:w-1/3 aspect-square relative bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden shrink-0">
              {/* <Image
                src={product.image || "/placeholder.png"}
                alt={product.name}
                fill
                className="object-cover"
              /> */}
              <ImageIcon size={96} className="dark:text-gray-300" />
            </div>

            {/* عنوان و ویژگی‌ها */}
            <div className="flex-1 space-y-4">
              <h1 className="text-2xl font-bold dark:text-white leading-tight">
                {product.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                {product.description}
              </p>

              {/* لیست ویژگی‌های کلیدی */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <h3 className="text-sm font-semibold dark:text-white mb-3">
                  ویژگی‌های کالا:
                </h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex gap-2">
                    <span className="text-gray-400">•</span>
                    <span>دسته‌بندی: {product.category.name}</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-gray-400">•</span>
                    <span>برند: {product.brand || "متفرقه"}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* تب توضیحات کامل */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold dark:text-white mb-4">
              معرفی محصول
            </h2>
            <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 text-sm leading-8">
              {product.description}
            </div>
          </div>
        </div>
        {/* بخش سایدبار اکشن (چپ) */}
        <aside className="md:col-span-4 lg:col-span-3">
          <ProductActionSidebar
            product={product}
            initialInCart={initialInCart}
          />
        </aside>
      </div>
    </div>
  );
}

export default HomeProductDetail;
