//@ts-nocheck

"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN")
    throw new Error("دسترسی غیرمجاز");
}

export async function getOrders({ page = 1, status = "", search = "" } = {}) {
  await requireAdmin();
  await connectDB();

  const limit = 10;
  const skip = (page - 1) * limit;
  const query = {};

  if (status) query.status = status;
  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: "i" } },
      { "shippingAddress.fullName": { $regex: search, $options: "i" } },
      { "shippingAddress.phone": { $regex: search, $options: "i" } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .populate("userId", "name email")
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    orders: JSON.parse(JSON.stringify(orders)),
    totalPages: Math.ceil(total / limit),
    total,
  };
}

export async function getOrderById(id) {
  try {
    await requireAdmin();
    await connectDB();
    const order = await Order.findById(id).populate("userId", "name email");
    return JSON.parse(JSON.stringify(order));
  } catch (error) {
    console.log("Get Order ID Error : ", error);
    throw new Error("در فرایند دریافت شناسه سفارش خطایی رخ داد");
  }
}

export async function updateOrderStatus(id, status) {
  try {
    await requireAdmin();
    await connectDB();
    await Order.findByIdAndUpdate(id, { status });
    revalidatePath("/panel/orders");
    revalidatePath(`/panel/orders/${id}`);
    return { success: true, message: "وضعیت سفارش بروز شد" };
  } catch (error) {
    console.log("Update Order Status Error : ", error);
    return {
      success: false,
      message: "در فرایند بروزرسانی وضعیت سفارش خطایی رخ داد",
    };
  }
}
