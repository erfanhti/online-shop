//@ts-nocheck

import { NextResponse } from "next/server";
import { verifyPayment } from "@/utils/zarinpal";
import { applyStockAndCoupon } from "@/actions/orderActions";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import connectDB from "@/utils/connectDB";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const orderId = searchParams.get("orderId");

  if (status !== "OK") {
    await connectDB();
    if (orderId) {
      await Order.findOneAndDelete({ _id: orderId, paymentStatus: "pending" });
    }
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
    );
  }

  try {
    await connectDB();

    const order = await Order.findById(orderId).populate("products.productId");

    if (!order) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
      );
    }

    // جلوگیری از پردازش تکراری در صورت فراخوانی دوباره callback
    if (order.paymentStatus === "paid") {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/order/${orderId}?orderNum=${order.refId}`,
      );
    }

    const result = await verifyPayment(authority!, order.totalPrice);

    if (!result.success) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed?orderId=${orderId}`,
      );
    }

    // پرداخت تایید شد: وضعیت سفارش، موجودی محصولات، مصرف کد تخفیف و خالی‌کردن سبد خرید
    await Order.findByIdAndUpdate(orderId, {
      paymentStatus: "paid",
      refId: result.refId,
    });

    const productsForStockUpdate = order.products.map((p) => ({
      productId: p.productId,
      quantity: p.quantity,
    }));

    await applyStockAndCoupon(
      productsForStockUpdate,
      order._id,
      order.couponCode,
    );
    await Cart.deleteOne({ userId: order.userId });

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/order/${orderId}?orderNum=${result.refId}&orderNumber=${order.orderNumber}`,
    );
  } catch (error) {
    console.error("Payment verify error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
    );
  }
}
