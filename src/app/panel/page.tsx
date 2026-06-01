//@ts-nocheck

import DashboardPage from "@/components/templates/adminPanelPages/DashboardPage";
import ErrorPage from "@/components/templates/ErrorPage";
import Product from "@/models/Product";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";

async function Panel() {
  try {
    await connectDB();

    const [categoryData, totalUsers, totalAdmins] = await Promise.all([
      getCategoryStats(),
      User_Shop.countDocuments(),
      User_Shop.countDocuments({ role: "ADMIN" }),
    ]);

    return (
      <div>
        <DashboardPage
          categoryData={JSON.parse(JSON.stringify(categoryData))}
          totalUsers={totalUsers}
          totalAdmins={totalAdmins}
        />
      </div>
    );
  } catch (error) {
    console.log(error);
    return (
      <ErrorPage error="خطا در اتصال به سرور یا پایگاه داده لطفا دوباره تلاش کنید" />
    );
  }
}

export default Panel;

async function getCategoryStats() {
  const stats = await Product.aggregate([
    {
      // مرحله ۱: گروه‌بندی بر اساس آی‌دی دسته‌بندی
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    {
      // مرحله ۲: اتصال به کالکشن دسته‌بندی‌ها برای گرفتن اطلاعات بیشتر
      $lookup: {
        from: "categories", // نام کالکشن در دیتابیس (معمولاً جمع نام مدل است)
        localField: "_id",
        foreignField: "_id",
        as: "categoryDetails",
      },
    },
    {
      // مرحله ۳: باز کردن آرایه ایجاد شده توسط lookup
      $unwind: "$categoryDetails",
    },
    {
      // مرحله ۴: فرمت‌بندی نهایی برای خروجی نمودار
      $project: {
        name: "$categoryDetails.name", // نام دسته‌بندی از کالکشن Category
        value: "$count",
        _id: 0,
      },
    },
  ]);
  return stats;
}
