import "server-only";

import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/Product";
import type { ClientSession, Types } from "mongoose";

interface StockUpdateItem {
  productId: Types.ObjectId;
  quantity: number;
}

export async function applyStockAndCoupon(
  productsInCart: StockUpdateItem[],
  orderId: Types.ObjectId,
  appliedCoupon: string | null,
  session?: ClientSession,
): Promise<void> {
  const paidOrder = await Order.findOne({
    _id: orderId,
    paymentStatus: "paid",
    status: { $in: ["pending", "confirmed", "processing", "shipped", "delivered"] },
  })
    .select("products couponCode")
    .session(session ?? null)
    .lean();

  if (!paidOrder) throw new Error("Order is not eligible for fulfillment");
  const orderProducts = paidOrder.products as Array<{
    productId: Types.ObjectId;
    quantity: number;
  }>;
  if (orderProducts.length !== productsInCart.length) {
    throw new Error("Order products do not match fulfillment request");
  }

  const orderItems = new Map<string, number>(
    orderProducts.map((item) => [
      String(item.productId),
      item.quantity,
    ]),
  );
  const requestedItems = new Map<string, number>();
  for (const item of productsInCart) {
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
      throw new Error("Invalid fulfillment quantity");
    }
    const key = String(item.productId);
    if (requestedItems.has(key))
      throw new Error("Duplicate fulfillment product");
    requestedItems.set(key, item.quantity);
  }
  if (
    requestedItems.size !== orderItems.size ||
    [...orderItems].some(
      ([id, quantity]) => requestedItems.get(id) !== quantity,
    )
  ) {
    throw new Error("Order products do not match fulfillment request");
  }

  const orderCoupon = paidOrder.couponCode?.trim().toUpperCase() ?? null;
  const requestedCoupon = appliedCoupon?.trim().toUpperCase() ?? null;
  if (orderCoupon !== requestedCoupon) {
    throw new Error("Order coupon does not match fulfillment request");
  }

  for (const item of productsInCart) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.quantity } },
      {
        $inc: { stock: -item.quantity, totalSold: item.quantity },
        $push: {
          salesHistory: {
            orderId,
            quantity: item.quantity,
            soldAt: new Date(),
          },
        },
      },
      { new: true, session },
    );
    if (!updated) throw new Error("موجودی محصول کافی نیست");
  }

  if (requestedCoupon) {
    const updated = await Coupon.findOneAndUpdate(
      {
        code: requestedCoupon,
        isActive: true,
        $or: [{ maxUse: null }, { $expr: { $lt: ["$used", "$maxUse"] } }],
      },
      { $inc: { used: 1 } },
      { new: true, session },
    );
    if (!updated) throw new Error("کد تخفیف دیگر قابل استفاده نیست");
  }
}
