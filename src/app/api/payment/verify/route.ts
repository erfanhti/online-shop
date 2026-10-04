import mongoose from "mongoose";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import User_Shop from "@/models/User";
import { NextResponse } from "next/server";
import { verifyPayment } from "@/utils/zarinpal";
import { applyStockAndCoupon } from "@/actions/orderActions";
import { sendOrderConfirmationEmail } from "@/actions/emailActions";
import { runTransaction } from "@/utils/dbTransaction";
import { createNotification } from "@/utils/createNotification";

const redirect = (path: string) =>
  NextResponse.redirect(`${process.env.NEXT_PUBLIC_BASE_URL}${path}`);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const orderId = searchParams.get("orderId");
  if (!orderId || !mongoose.isValidObjectId(orderId) || !authority)
    return redirect("/payment/failed");

  try {
    await connectDB();
    const now = new Date();
    const pendingOrder = await Order.findOne({
      _id: orderId,
      paymentStatus: "pending",
      status: "pending",
      paymentExpiresAt: { $gt: now },
    });
    if (!pendingOrder) {
      const existing = await Order.findById(orderId)
        .select("status paymentStatus refId totalPrice authority")
        .lean();
      if (existing?.paymentStatus === "paid") {
        return redirect(`/order/${orderId}?orderNum=${existing.refId ?? ""}`);
      }
      if (
        existing?.paymentStatus === "verifying" ||
        existing?.paymentStatus === "needs_review"
      ) {
        return redirect(`/payment/failed?orderId=${orderId}&status=review`);
      }
      if (
        status === "OK" &&
        existing?.status === "cancelled" &&
        existing.paymentStatus === "pending"
      ) {
        if (existing.authority && existing.authority !== authority) {
          return redirect("/payment/failed");
        }
        const cancelledOrderPayment = await verifyPayment(
          authority,
          existing.totalPrice,
        );
        if (cancelledOrderPayment.success) {
          await Order.updateOne(
            {
              _id: orderId,
              status: "cancelled",
              paymentStatus: "pending",
            },
            {
              $set: {
                paymentStatus: "needs_review",
                refId: cancelledOrderPayment.refId,
                authority,
              },
            },
          );
          return redirect(`/payment/failed?orderId=${orderId}&status=review`);
        }
      }
      return redirect(`/payment/failed?orderId=${orderId}`);
    }
    if (status !== "OK") {
      return redirect(`/payment/failed?orderId=${orderId}`);
    }
    if (!pendingOrder.authority || pendingOrder.authority !== authority)
      return redirect("/payment/failed");
    const result = await verifyPayment(authority, pendingOrder.totalPrice);
    if (!result.success) {
      return redirect(`/payment/failed?orderId=${orderId}`);
    }
    const claimed = await runTransaction(async (session) => {
      return Order.findOneAndUpdate(
        { _id: orderId, paymentStatus: "pending", status: "pending" },
        {
          $set: {
            paymentStatus: "verifying",
            refId: result.refId,
            authority,
          },
        },
        { new: true, session },
      );
    });
    if (!claimed) {
      await Order.updateOne(
        {
          _id: orderId,
          status: "cancelled",
          paymentStatus: "pending",
        },
        {
          $set: {
            paymentStatus: "needs_review",
            refId: result.refId,
            authority,
          },
        },
      );
      return redirect(`/payment/failed?orderId=${orderId}&status=review`);
    }

    try {
      await runTransaction(async (session) => {
        const finalizing = await Order.findOneAndUpdate(
          { _id: orderId, paymentStatus: "verifying", status: "pending" },
          { $set: { paymentStatus: "paid" } },
          { new: true, session },
        );
        if (!finalizing) {
          throw new Error("Order is no longer available for finalization");
        }

        await applyStockAndCoupon(
          finalizing.products.map((p) => ({
            productId: p.productId,
            quantity: p.quantity,
          })),
          finalizing._id,
          finalizing.couponCode ?? null,
          session,
        );
        await Cart.deleteOne({ userId: finalizing.userId }, { session });
      });
    } catch (fulfillmentError) {
      console.error("Order fulfillment after payment failed:", fulfillmentError);
      await Order.updateOne(
        { _id: orderId, paymentStatus: "verifying" },
        { $set: { paymentStatus: "needs_review" } },
      );
      return redirect(`/payment/failed?orderId=${orderId}&status=review`);
    }
    const admins = await User_Shop.find({ role: "ADMIN" }).select("_id").lean();
    await Promise.all(admins.map((admin) => createNotification({
      recipientId: admin._id.toString(),
      type: "payment_received",
      title: "پرداخت جدید دریافت شد",
      message: `سفارش ${pendingOrder.orderNumber}`,
      href: `/panel/orders/${orderId}`,
      entityType: "order",
      entityId: orderId,
      eventKey: `payment-received:${orderId}:${admin._id.toString()}`,
    })));
    await Promise.all(admins.map((admin) => createNotification({
      recipientId: admin._id.toString(),
      type: "new_order",
      title: "سفارش جدید ثبت شد",
      message: `سفارش ${pendingOrder.orderNumber}`,
      href: `/panel/orders/${orderId}`,
      entityType: "order",
      entityId: orderId,
      eventKey: `new-order:${orderId}:${admin._id.toString()}`,
    })));
    await createNotification({
      recipientId: pendingOrder.userId.toString(),
      type: "payment_received",
      title: "پرداخت با موفقیت انجام شد",
      message: `پرداخت سفارش ${pendingOrder.orderNumber} تأیید شد.`,
      href: `/order/${orderId}`,
      entityType: "order",
      entityId: orderId,
      eventKey: `payment-received-user:${orderId}`,
    });
    try {
      const user = await User_Shop.findById(pendingOrder.userId)
        .select("email")
        .lean();
      if (user?.email)
        await sendOrderConfirmationEmail(
          {
            orderNumber: pendingOrder.orderNumber,
            products: pendingOrder.products,
            subtotal: pendingOrder.subtotal,
            discountAmount: pendingOrder.discountAmount,
            shippingCost: pendingOrder.shippingCost,
            totalPrice: pendingOrder.totalPrice,
            shippingAddress: pendingOrder.shippingAddress,
            refId: result.refId,
          },
          user.email,
        );
    } catch (error) {
      console.error("Order confirmation email failed:", error);
    }
    return redirect(
      `/order/${orderId}?orderNum=${result.refId}&orderNumber=${pendingOrder.orderNumber}`,
    );
  } catch (error) {
    console.error("Payment verify error:", error);
    return redirect("/payment/failed");
  }
}
