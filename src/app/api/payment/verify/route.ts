//@ts-nocheck

import { NextResponse } from "next/server";
import { verifyPayment } from "@/utils/zarinpal";
import Order from "@/models/Order";
import connectDB from "@/utils/connectDB";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const orderId = searchParams.get("orderId");

  if (status !== "OK") {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed?orderId=${orderId}`,
    );
  }

  try {
    await connectDB();

    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
      );
    }

    const result = await verifyPayment(authority!, order.totalPrice);

    if (result.success) {
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "paid",
        refId: result.refId,
      });

      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/order/${orderId}?orderNum=${result.refId}`,
      );
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed?orderId=${orderId}`,
    );
  } catch (error) {
    console.error("Payment verify error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
    );
  }
}
