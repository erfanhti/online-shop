"use client";

import { useState } from "react";
import { FileText, Settings2, MessageSquare } from "lucide-react";
import { e2p } from "@/utils/replaceNumbers";
import ProductSpecsTable from "./ProductSpecsTable";
import ProductReviewsSection, {
  type ProductReview,
} from "./ProductReviewsSection";
import type { IProduct } from "@/models/Product";

export type TabProduct = Omit<IProduct, "category"> & {
  category: {
    _id: string;
    name: string;
  };
};

interface TabSectionsClientProps {
  product: TabProduct;
  userId?: string;
  productId: string;
  reviews: ProductReview[];
  rating: number;
}

const TABS = [
  {
    id: "specs",
    label: "مشخصات",
    icon: Settings2,
  },
  {
    id: "desc",
    label: "توضیحات",
    icon: FileText,
  },
  {
    id: "reviews",
    label: "نظرات",
    icon: MessageSquare,
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function TabSectionsClient({
  product,
  userId,
  productId,
  reviews,
  rating,
}: TabSectionsClientProps) {
  const [activeTab, setActiveTab] = useState<TabId>("specs");

  const reviewsCount = reviews.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-none">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition whitespace-nowrap border-b-2 cursor-pointer ${
                isActive
                  ? "border-sky-600 text-sky-600 dark:text-sky-400"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            >
              <tab.icon size={16} />

              {tab.label}

              {tab.id === "reviews" && reviewsCount > 0 && (
                <span className="bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400 text-xs font-bold px-2 py-0.5 rounded-full">
                  {e2p(reviewsCount)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-6">
        {/* Description */}
        <div className={activeTab === "desc" ? "block" : "hidden"}>
          <div className="prose prose-sm max-w-none dark:prose-invert text-gray-700 dark:text-gray-300 leading-8">
            <p>{product.description}</p>
          </div>
        </div>

        {/* Specs */}
        <div className={activeTab === "specs" ? "block" : "hidden"}>
          <ProductSpecsTable
            specs={product.specs}
            brand={product.brand}
            category={product.category}
            sku={product.sku}
          />
        </div>

        {/* Reviews */}
        <div className={activeTab === "reviews" ? "block" : "hidden"}>
          <ProductReviewsSection
            productId={productId}
            userId={userId}
            initialReviews={reviews}
            rating={rating}
          />
        </div>
      </div>
    </div>
  );
}

// //@ts-nocheck
// "use client";

// import { useState } from "react";
// import { FileText, Settings2, MessageSquare } from "lucide-react";
// import { e2p } from "@/utils/replaceNumbers";
// import ProductSpecsTable from "./ProductSpecsTable";
// import ProductReviewsSection from "./ProductReviewsSection";

// const TABS = [
//   { id: "specs", label: "مشخصات", icon: Settings2 },
//   { id: "desc", label: "توضیحات", icon: FileText },
//   { id: "reviews", label: "نظرات", icon: MessageSquare },
// ];

// export default function TabSectionsClient({
//   product,
//   userId,
//   productId,
//   reviews,
//   rating,
// }) {
//   const [activeTab, setActiveTab] = useState("specs");

//   // ✅ تعداد واقعی رو از آرایه reviews می‌گیریم، نه از product.numReviews
//   // چون بعد از ثبت نظر جدید، product.numReviews آپدیت نمی‌شه تا revalidate بشه
//   const reviewsCount = Array.isArray(reviews) ? reviews.length : 0;

//   return (
//     <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
//       {/* Tab bar */}
//       <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-none">
//         {TABS.map((tab) => {
//           const isActive = activeTab === tab.id;
//           return (
//             <button
//               key={tab.id}
//               onClick={() => setActiveTab(tab.id)}
//               className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition whitespace-nowrap border-b-2 cursor-pointer ${
//                 isActive
//                   ? "border-sky-600 text-sky-600 dark:text-sky-400"
//                   : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
//               }`}
//             >
//               <tab.icon size={16} />
//               {tab.label}
//               {/* ✅ badge رو از reviews.length می‌گیریم */}
//               {tab.id === "reviews" && reviewsCount > 0 && (
//                 <span className="bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400 text-xs font-bold px-2 py-0.5 rounded-full">
//                   {e2p(reviewsCount)}
//                 </span>
//               )}
//             </button>
//           );
//         })}
//       </div>

//       <div className="p-6">
//         <div className={activeTab === "desc" ? "block" : "hidden"}>
//           <div className="prose prose-sm max-w-none dark:prose-invert text-gray-700 dark:text-gray-300 leading-8">
//             <p>{product.description}</p>
//           </div>
//         </div>

//         <div className={activeTab === "specs" ? "block" : "hidden"}>
//           <ProductSpecsTable
//             specs={product.specs}
//             stock={product.stock}
//             brand={product.brand}
//             category={product.category}
//             sku={product.sku}
//           />
//         </div>

//         <div className={activeTab === "reviews" ? "block" : "hidden"}>
//           {/* ✅ همیشه mount هست، فقط visibility عوض می‌شه */}
//           <ProductReviewsSection
//             productId={productId}
//             userId={userId}
//             initialReviews={reviews}
//             rating={rating}
//             // numReviews={reviewsCount}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }
