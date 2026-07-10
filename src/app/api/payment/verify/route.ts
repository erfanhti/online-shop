//@ts-nocheck

import { NextResponse } from "next/server";
import { verifyPayment } from "@/utils/zarinpal";
import { applyStockAndCoupon } from "@/actions/orderActions";
import { sendOrderConfirmationEmail } from "@/actions/emailActions";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import User_Shop from "@/models/User";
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

    // ── ارسال ایمیل تایید سفارش ──
    // این بخش عمداً بدون throw است تا در صورت خطا، فرآیند پرداخت مختل نشود
    try {
      const user = await User_Shop.findById(order.userId).select("email name");
      if (user?.email) {
        await sendOrderConfirmationEmail(
          {
            orderNumber: order.orderNumber,
            products: order.products.map((p) => ({
              name: p.name,
              price: p.price,
              quantity: p.quantity,
            })),
            subtotal: order.subtotal,
            discountAmount: order.discountAmount,
            shippingCost: order.shippingCost,
            totalPrice: order.totalPrice,
            shippingAddress: order.shippingAddress,
            refId: result.refId,
          },
          user.email,
        );
      }
    } catch (emailError) {
      console.error("Order confirmation email failed silently:", emailError);
    }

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

// //@ts-nocheck

// import { NextResponse } from "next/server";
// import { verifyPayment } from "@/utils/zarinpal";
// import { applyStockAndCoupon } from "@/actions/orderActions";
// import Order from "@/models/Order";
// import Cart from "@/models/Cart";
// import connectDB from "@/utils/connectDB";

// export async function GET(req: Request) {
//   const { searchParams } = new URL(req.url);
//   const authority = searchParams.get("Authority");
//   const status = searchParams.get("Status");
//   const orderId = searchParams.get("orderId");

//   if (status !== "OK") {
//     await connectDB();
//     if (orderId) {
//       await Order.findOneAndDelete({ _id: orderId, paymentStatus: "pending" });
//     }
//     return NextResponse.redirect(
//       `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
//     );
//   }

//   try {
//     await connectDB();

//     const order = await Order.findById(orderId).populate("products.productId");

//     if (!order) {
//       return NextResponse.redirect(
//         `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
//       );
//     }

//     // جلوگیری از پردازش تکراری در صورت فراخوانی دوباره callback
//     if (order.paymentStatus === "paid") {
//       return NextResponse.redirect(
//         `${process.env.NEXT_PUBLIC_BASE_URL}/order/${orderId}?orderNum=${order.refId}`,
//       );
//     }

//     const result = await verifyPayment(authority!, order.totalPrice);

//     if (!result.success) {
//       return NextResponse.redirect(
//         `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed?orderId=${orderId}`,
//       );
//     }

//     // پرداخت تایید شد: وضعیت سفارش، موجودی محصولات، مصرف کد تخفیف و خالی‌کردن سبد خرید
//     await Order.findByIdAndUpdate(orderId, {
//       paymentStatus: "paid",
//       refId: result.refId,
//     });

//     const productsForStockUpdate = order.products.map((p) => ({
//       productId: p.productId,
//       quantity: p.quantity,
//     }));

//     await applyStockAndCoupon(
//       productsForStockUpdate,
//       order._id,
//       order.couponCode,
//     );
//     await Cart.deleteOne({ userId: order.userId });

//     return NextResponse.redirect(
//       `${process.env.NEXT_PUBLIC_BASE_URL}/order/${orderId}?orderNum=${result.refId}&orderNumber=${order.orderNumber}`,
//     );
//   } catch (error) {
//     console.error("Payment verify error:", error);
//     return NextResponse.redirect(
//       `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
//     );
//   }
// }
