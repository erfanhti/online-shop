"use client";

export interface RecentlyViewedProduct {
  _id: string;
  name: string;
  images: { url: string; id: string }[];
  price: number;
  finalPrice?: number;
  discount: number;
  discountEndsAt?: string | Date | null;
  stock: number;
  rating?: number;
  numReviews?: number;
  viewedAt?: number;
}

const STORAGE_KEY = "recently_viewed_products";
const MAX_ITEMS = 10;

// ثبت یک محصول در لیست بازدیدشده‌ها (فراخوانی از صفحه جزئیات محصول)
export function addRecentlyViewed(product: RecentlyViewedProduct) {
  if (typeof window === "undefined" || !product?._id) return;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: RecentlyViewedProduct[] = raw ? JSON.parse(raw) : [];

    const filtered = list.filter((p) => p._id !== product._id);

    const entry = {
      _id: product._id,
      name: product.name,
      images: product.images,
      price: product.price,
      finalPrice: product.finalPrice,
      discount: product.discount,
      discountEndsAt: product.discountEndsAt,
      stock: product.stock,
      rating: product.rating,
      numReviews: product.numReviews,
      viewedAt: Date.now(),
    };

    const updated = [entry, ...filtered].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error("خطا در ذخیره محصول بازدیدشده:", error);
  }
}

// خواندن لیست محصولات بازدیدشده
export function getRecentlyViewed(excludeId?: string): RecentlyViewedProduct[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: RecentlyViewedProduct[] = raw ? JSON.parse(raw) : [];
    return excludeId ? list.filter((p) => p._id !== excludeId) : list;
  } catch (error) {
    console.error("خطا در خواندن محصولات بازدیدشده:", error);
    return [];
  }
}
