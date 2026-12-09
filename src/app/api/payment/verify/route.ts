import mongoose from "mongoose";
import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import User_Shop from "@/models/User";
import { NextResponse } from "next/server";
import { verifyPayment } from "@/utils/zarinpal";
import { applyStockAndCoupon } from "@/services/orderFulfillmentService";
import { sendOrderConfirmationEmail } from "@/services/emailService";
import { runTransaction } from "@/utils/dbTransaction";
import { createNotification } from "@/utils/createNotification";
import type { IOrder } from "@/models/Order";

const redirect = (path: string) =>
  NextResponse.redirect(`${process.env.BASE_URL}${path}`);

async function markPaymentFailed(
  order: Pick<IOrder, "_id" | "userId" | "checkoutKey">,
  authority: string,
): Promise<boolean> {
  const now = new Date();
  const update = await Order.updateOne(
    {
      _id: order._id,
      status: "pending",
      paymentStatus: "pending",
      authority,
    },
    {
      $set: {
        status: "cancelled",
        paymentStatus: "failed",
        cancelReason: "other",
        cancelDescription: "پرداخت توسط درگاه ناموفق یا لغو شد",
      },
      $push: { statusHistory: { status: "cancelled", changedAt: now } },
    },
  );

  if (update.modifiedCount !== 1) return false;

  if (order.checkoutKey) {
    await Cart.updateOne(
      { userId: order.userId, checkoutLockToken: order.checkoutKey },
      { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
    );
  }

  return true;
}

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
        .select("status paymentStatus refId totalPrice authority userId checkoutKey paymentExpiresAt createdAt")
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
      const existingPaymentExpired = existing
        ? existing.paymentExpiresAt
          ? existing.paymentExpiresAt <= now
          : existing.createdAt
            ? new Date(existing.createdAt).getTime() + 30 * 60 * 1000 <=
              now.getTime()
            : false
        : false;
      const wasCancelledUnpaidOrder =
        existing?.status === "cancelled" &&
        (existing.paymentStatus === "pending" ||
          existing.paymentStatus === "failed");
      const wasExpiredPendingOrder =
        existing?.status === "pending" &&
        existing.paymentStatus === "pending" &&
        existingPaymentExpired;

      if (
        status === "OK" &&
        existing &&
        (wasCancelledUnpaidOrder || wasExpiredPendingOrder)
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
              authority: existing.authority ?? null,
              $or: [
                {
                  status: "cancelled",
                  paymentStatus: { $in: ["pending", "failed"] },
                },
                {
                  status: "pending",
                  paymentStatus: "pending",
                  $or: [
                    { paymentExpiresAt: { $lte: now } },
                    {
                      paymentExpiresAt: null,
                      createdAt: { $lte: new Date(now.getTime() - 30 * 60 * 1000) },
                    },
                  ],
                },
              ],
            },
            {
              $set: {
                paymentStatus: "needs_review",
                refId: cancelledOrderPayment.refId,
                authority,
              },
              $unset: { archivedAt: 1 },
            },
          );
          return redirect(`/payment/failed?orderId=${orderId}&status=review`);
        }
      }
      if (
        status !== "OK" &&
        existing?.status === "pending" &&
        existing.paymentStatus === "pending"
      ) {
        if (existing.authority !== authority)
          return redirect("/payment/failed");
        await markPaymentFailed(existing, authority);
      }
      return redirect(`/payment/failed?orderId=${orderId}`);
    }
    if (pendingOrder.authority && pendingOrder.authority !== authority)
      return redirect("/payment/failed");
    if (status !== "OK") {
      await markPaymentFailed(pendingOrder, authority);
      return redirect(`/payment/failed?orderId=${orderId}`);
    }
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
          paymentStatus: { $in: ["pending", "failed"] },
          $or: [{ authority }, { authority: null }],
        },
        {
          $set: {
            paymentStatus: "needs_review",
            refId: result.refId,
            authority,
          },
          $unset: { archivedAt: 1 },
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
