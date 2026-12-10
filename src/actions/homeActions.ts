"use server";

import connectDB from "@/utils/connectDB";
import Product from "@/models/Product";
import Category from "@/models/Category";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// ─────────────────────────────────────────
// پرفروش‌ترین محصولات (بر اساس مجموع quantity در سفارشات غیر لغو شده)
// ─────────────────────────────────────────
async function getBestSellingProducts(limit: number = 8) {
  const bestSellers = await Product.find({
    isActive: true,
    totalSold: { $gt: 0 },
  })
    .sort({ totalSold: -1 })
    .limit(limit)
    .populate("category");

  if (bestSellers.length === 0) {
    // اگر هنوز هیچ محصولی فروش نداشته، بر اساس امتیاز محصولات فعال برگردان
    const fallback = await Product.find({ isActive: true, stock: { $gt: 0 } })
      .sort({ rating: -1, numReviews: -1 })
      .limit(limit)
      .populate("category");

    return fallback;
  }

  return bestSellers;
}

// ─────────────────────────────────────────
// جدیدترین محصولات
// ─────────────────────────────────────────
async function getNewestProducts(limit: number = 8) {
  const products = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("category");

  return products;
}

// ─────────────────────────────────────────
// محصولات دارای تخفیف ویژه
// ─────────────────────────────────────────
async function getDiscountedProducts(limit: number = 8) {
  const now = new Date();
  const products = await Product.find({
    isActive: true,
    discount: { $gt: 0 },
    $or: [{ discountEndsAt: null }, { discountEndsAt: { $gt: now } }],
    stock: { $gt: 0 },
  })
    .sort({ discount: -1 })
    .limit(limit)
    .populate("category");

  return products;
}

// ─────────────────────────────────────────
// دیتای کامل صفحه اصلی - یک کوئری موازی برای پرفورمنس بهتر
// ─────────────────────────────────────────
export async function getHomePageData() {
  await connectDB();

  const [bestSelling, newest, discounted, categories] = await Promise.all([
    getBestSellingProducts(8),
    getNewestProducts(8),
    getDiscountedProducts(6),
  Category.find({ parentId: null }).sort({ name: 1 }).limit(8),
  ]);

  return {
    bestSelling: serialize(bestSelling),
    newest: serialize(newest),
    discounted: serialize(discounted),
    categories: serialize(categories),
  };
}
