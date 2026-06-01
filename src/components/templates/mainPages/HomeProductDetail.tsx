//@ts-nocheck

//HomeProductDetail.tsx
import Image from "next/image";
import ProductActionSidebar from "@/components/modules/mainPage/ProductActionSidebar";
import ReviewSection from "@/components/modules/mainPage/ReviewSection";
import { ImageIcon, Star } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import AddToWishlistButton from "@/components/modules/mainPage/AddToWishlistButton";

function HomeProductDetail({
  product,
  initialInCart,
  currentUserId,
  productReviews,
  initialIsFavorite,
}) {
  return (
    <div className="container mx-auto max-w-10xl">
      {/* Breadcrumb (مسیر راهنما) */}
      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        خانه / محصولات / {product.category.name} /{" "}
        <span className="text-gray-800 dark:text-white font-medium">
          {product.name}
        </span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* بخش اطلاعات محصول */}
        <div className="md:col-span-8 lg:col-span-9 space-y-6">
          {" "}
          {/* فاصله بین سکشن‌ها را کمی منطقی‌تر کردیم */}
          <div className="flex flex-col md:flex-row gap-8 bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800">
            {/* تصویر محصول */}
            <div className="w-full grid place-items-center md:w-1/3 aspect-square relative bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden shrink-0">
              <ImageIcon size={96} className="dark:text-gray-300" />
            </div>

            {/* عنوان و ویژگی‌ها */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold dark:text-white leading-tight">
                  {product.name}
                </h1>
                <AddToWishlistButton
                  productId={product._id}
                  userId={currentUserId}
                  initialIsFavorite={initialIsFavorite}
                />
              </div>

              {/* بخش نمایش میانگین امتیازات */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-bold text-gray-800 dark:text-white">
                    {e2p(product.rating)}
                  </span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  (از مجموع {e2p(product.numReviews)} رأی)
                </span>
              </div>

              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mt-4">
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
          {/* اضافه شدن کامپوننت نظرات به پایین محتوا */}
          <ReviewSection
            productId={product._id.toString()}
            userId={currentUserId}
            initialReviews={productReviews}
          />
        </div>

        {/* بخش سایدبار اکشن (چپ) */}
        <aside className="md:col-span-4 lg:col-span-3 sticky top-38">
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
