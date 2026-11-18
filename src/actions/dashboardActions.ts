"use server";

import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import User_Shop from "@/models/User";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Coupon from "@/models/Coupon";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session?.user?.role !== "ADMIN") {
    throw new Error("دسترسی غیرمجاز");
  }
}

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// ─── Helper: date range builder ───────────────────────────────────────────────
function getDateRange(
  period: string,
  customStart?: string,
  customEnd?: string,
) {
  const now = new Date();
  let start: Date;
  let end: Date = new Date(now);
  end.setHours(23, 59, 59, 999);

  switch (period) {
    case "daily":
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
      break;
    case "weekly":
      start = new Date(now);
      start.setDate(now.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      break;
    case "monthly":
      start = new Date(now);
      start.setDate(now.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      break;
    case "yearly":
      start = new Date(now);
      start.setMonth(now.getMonth() - 11);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      break;
    case "custom":
      if (customStart && customEnd) {
        start = new Date(`${customStart}T00:00:00`);
        end = new Date(`${customEnd}T23:59:59.999`);
      } else if (customStart) {
        start = new Date(`${customStart}T00:00:00`);
      } else {
        start = new Date(now);
        start.setMonth(start.getMonth() - 1);
        start.setHours(0, 0, 0, 0);
      }
      break;
    default:
      start = new Date(now);
      start.setDate(now.getDate() - 29);
      start.setHours(0, 0, 0, 0);
  }

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    throw new Error("بازهٔ زمانی انتخاب‌شده معتبر نیست");
  }

  return { start, end };
}

// ─── Helper: group format ─────────────────────────────────────────────────────
function getGroupFormat(period: string) {
  switch (period) {
    case "daily":
      return { format: "%H:00", unit: "hour" };
    case "weekly":
    case "monthly":
      return { format: "%Y-%m-%d", unit: "day" };
    case "yearly":
      return { format: "%Y-%m", unit: "month" };
    case "custom":
      return { format: "%Y-%m-%d", unit: "day" };
    default:
      return { format: "%Y-%m-%d", unit: "day" };
  }
}

function getExpectedLabels(period: string, start: Date, end: Date) {
  if (period === "daily") {
    return Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);
  }

  const labels: string[] = [];
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);

  if (period === "yearly") {
    cursor.setDate(1);
    while (cursor <= end) {
      labels.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`);
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return labels;
  }

  while (cursor <= end) {
    labels.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return labels;
}

function completeTimeSeries(
  period: string,
  start: Date,
  end: Date,
  rows: Array<{ _id: string; count: number; revenue?: number }>,
) {
  const rowByLabel = new Map(rows.map((row) => [row._id, row]));
  return getExpectedLabels(period, start, end).map((label) => {
    const row = rowByLabel.get(label);
    return { label, count: row?.count ?? 0, revenue: row?.revenue ?? 0 };
  });
}

// ─── 1. Overview Stats ────────────────────────────────────────────────────────
export async function getOverviewStats() {
  await requireAdmin();
  await connectDB();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    0,
    23,
    59,
    59,
  );

  const [
    totalOrders,
    totalUsers,
    totalProducts,
    totalCategories,
    revenueAgg,
    ordersThisMonth,
    ordersLastMonth,
    usersThisMonth,
    usersLastMonth,
    revenueThisMonth,
    revenueLastMonth,
    pendingOrders,
    cancelledOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    User_Shop.countDocuments(),
    Product.countDocuments(),
    Category.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" }, paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Order.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    }),
    User_Shop.countDocuments({ createdAt: { $gte: startOfMonth } }),
    User_Shop.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    }),
    Order.aggregate([
      {
        $match: {
          status: { $ne: "cancelled" },
          paymentStatus: "paid",
          createdAt: { $gte: startOfMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    Order.aggregate([
      {
        $match: {
          status: { $ne: "cancelled" },
          paymentStatus: "paid",
          createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    Order.countDocuments({ status: "pending" }),
    Order.countDocuments({ status: "cancelled" }),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;
  const revThisMonth = revenueThisMonth[0]?.total || 0;
  const revLastMonth = revenueLastMonth[0]?.total || 0;

  const calcGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  return serialize({
    totalOrders,
    totalUsers,
    totalProducts,
    totalCategories,
    totalRevenue,
    pendingOrders,
    cancelledOrders,
    growth: {
      orders: calcGrowth(ordersThisMonth, ordersLastMonth),
      users: calcGrowth(usersThisMonth, usersLastMonth),
      revenue: calcGrowth(revThisMonth, revLastMonth),
    },
  });
}

// ─── 2. Orders Analytics ──────────────────────────────────────────────────────
export async function getOrdersAnalytics(
  period = "monthly",
  customStart?: string,
  customEnd?: string,
) {
  await requireAdmin();
  await connectDB();

  const { start, end } = getDateRange(period, customStart, customEnd);
  const { format } = getGroupFormat(period);

  const [timeSeriesData, statusDistribution, revenueByStatus] =
    await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format,
                date: "$createdAt",
                timezone: "Asia/Tehran",
              },
            },
            count: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$status", "cancelled"] },
                      { $eq: ["$paymentStatus", "paid"] },
                    ],
                  },
                  "$totalPrice",
                  0,
                ],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        {
          $match: {
            status: { $ne: "cancelled" },
            paymentStatus: "paid",
            createdAt: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

  const statusMap = {
    pending: "در انتظار",
    confirmed: "تایید شده",
    processing: "در پردازش",
    shipped: "ارسال شده",
    delivered: "تحویل شده",
    cancelled: "لغو شده",
  };

  const completeOrdersTimeSeries = completeTimeSeries(period, start, end, timeSeriesData);

  return serialize({
    timeSeries: completeOrdersTimeSeries.map((d) => ({
      label: d.label,
      سفارشات: d.count,
      درآمد: d.revenue,
    })),
    statusDistribution: statusDistribution.map((d) => ({
      name: statusMap[d._id] || d._id,
      value: d.count,
      key: d._id,
    })),
    totalRevenue: revenueByStatus[0]?.total || 0,
    totalCount: revenueByStatus[0]?.count || 0,
  });
}

// ─── 3. Users Analytics ───────────────────────────────────────────────────────
export interface PaymentMethodsAnalyticsData {
  paymentMethodDistribution: Array<{
    name: string;
    value: number;
    key: "card" | "wallet";
  }>;
  totalOrders: number;
}

export async function getPaymentMethodsAnalytics(
  period = "monthly",
  customStart?: string,
  customEnd?: string,
): Promise<PaymentMethodsAnalyticsData> {
  await requireAdmin();
  await connectDB();

  const { start, end } = getDateRange(period, customStart, customEnd);

  const paymentMethodStats = await Order.aggregate<{
    _id: "card" | "wallet";
    count: number;
  }>([
    {
      $match: {
        createdAt: { $gte: start, $lte: end },
        paymentMethod: { $in: ["card", "wallet"] },
      },
    },
    {
      $group: {
        _id: "$paymentMethod",
        count: { $sum: 1 },
      },
    },
  ]);

  const countByMethod = new Map(
    paymentMethodStats.map((item) => [item._id, item.count]),
  );

  const paymentMethodDistribution: PaymentMethodsAnalyticsData["paymentMethodDistribution"] = [
    {
      name: "کارت بانکی",
      value: countByMethod.get("card") ?? 0,
      key: "card",
    },
    {
      name: "کیف پول",
      value: countByMethod.get("wallet") ?? 0,
      key: "wallet",
    },
  ];

  return serialize({
    paymentMethodDistribution,
    totalOrders: paymentMethodDistribution.reduce(
      (total, item) => total + item.value,
      0,
    ),
  });
}

export async function getUsersAnalytics(
  period = "monthly",
  customStart?: string,
  customEnd?: string,
) {
  await requireAdmin();
  await connectDB();

  const { start, end } = getDateRange(period, customStart, customEnd);
  const { format } = getGroupFormat(period);

  const [timeSeriesData, roleDistribution, topBuyers] = await Promise.all([
    User_Shop.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format,
              date: "$createdAt",
              timezone: "Asia/Tehran",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    User_Shop.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    Order.aggregate([
      {
        $match: {
          status: { $ne: "cancelled" },
          paymentStatus: "paid",
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: "$userId",
          totalSpent: { $sum: "$totalPrice" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "user_shops",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          name: "$user.name",
          email: "$user.email",
          totalSpent: 1,
          orderCount: 1,
        },
      },
    ]),
  ]);

  const completeUsersTimeSeries = completeTimeSeries(period, start, end, timeSeriesData);

  return serialize({
    timeSeries: completeUsersTimeSeries.map((d) => ({
      label: d.label,
      کاربران: d.count,
    })),
    roleDistribution: roleDistribution.map((d) => ({
      name: d._id === "ADMIN" ? "ادمین" : "کاربر عادی",
      value: d.count,
    })),
    topBuyers,
  });
}

// ─── 4. Products & Categories Analytics ───────────────────────────────────────
export async function getProductsAnalytics(
  period = "monthly",
  customStart?: string,
  customEnd?: string,
) {
  await requireAdmin();
  await connectDB();

  const { start, end } = getDateRange(period, customStart, customEnd);

  const [categoryStats, topSellingProducts, stockStats, activeVsInactive] =
    await Promise.all([
      Product.aggregate([
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 },
            totalStock: { $sum: "$stock" },
            avgPrice: { $avg: "$price" },
          },
        },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "categoryDetails",
          },
        },
        {
          $unwind: {
            path: "$categoryDetails",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            name: "$categoryDetails.name",
            value: "$count",
            totalStock: 1,
            avgPrice: 1,
          },
        },
        { $sort: { value: -1 } },
        { $limit: 10 },
      ]),
      Order.aggregate([
        {
          $match: {
            status: { $ne: "cancelled" },
            paymentStatus: "paid",
            createdAt: { $gte: start, $lte: end },
          },
        },
        { $unwind: "$products" },
        {
          $group: {
            _id: "$products.productId",
            name: { $first: "$products.name" },
            totalSold: { $sum: "$products.quantity" },
            totalRevenue: {
              $sum: { $multiply: ["$products.price", "$products.quantity"] },
            },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
        {
          $project: {
            _id: 0,
            name: 1,
            totalSold: 1,
            totalRevenue: 1,
          },
        },
      ]),
      Product.aggregate([
        {
          $group: {
            _id: null,
            outOfStock: { $sum: { $cond: [{ $eq: ["$stock", 0] }, 1, 0] } },
            lowStock: {
              $sum: {
                $cond: [
                  { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", 5] }] },
                  1,
                  0,
                ],
              },
            },
            inStock: { $sum: { $cond: [{ $gt: ["$stock", 5] }, 1, 0] } },
          },
        },
      ]),
      Product.aggregate([{ $group: { _id: "$isActive", count: { $sum: 1 } } }]),
    ]);

  const stock = stockStats[0] || { outOfStock: 0, lowStock: 0, inStock: 0 };

  return serialize({
    categoryStats,
    topSellingProducts,
    stockDistribution: [
      { name: "موجود", value: stock.inStock },
      { name: "موجودی کم", value: stock.lowStock },
      { name: "ناموجود", value: stock.outOfStock },
    ],
    activeVsInactive: activeVsInactive.map((d) => ({
      name: d._id ? "فعال" : "غیرفعال",
      value: d.count,
    })),
  });
}

// ─── 5. Coupons Table ────────────────────────────────────────────────────────
interface CouponsDashboardParams {
  sortBy?: string;
  sortDir?: "asc" | "desc";
  page?: number | string;
  limit?: number | string;
}

export async function getCouponsForDashboard({
  sortBy = "createdAt",
  sortDir = "desc",
  page = 1,
  limit = 8,
}: CouponsDashboardParams = {}) {
  await requireAdmin();
  await connectDB();

  const pageNum = Number(page) || 1;
  const limitNum = Number(limit) || 8;
  const skip = (pageNum - 1) * limitNum;

  const query: Record<string, never> = {};

  const sortObj: Record<string, 1 | -1> = {};
  sortObj[sortBy] = sortDir === "asc" ? 1 : -1;

  const [coupons, total] = await Promise.all([
    Coupon.find(query).sort(sortObj).skip(skip).limit(limitNum).lean(),
    Coupon.countDocuments(query),
  ]);

  return {
    coupons: serialize(coupons),
    total,
    totalPages: Math.ceil(total / limitNum),
  };
}
