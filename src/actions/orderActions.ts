// @ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import { checkoutSchema } from "@/lib/validation";
import { validateCoupon } from "./couponActions";
import Coupon from "@/models/Coupon";
import User_Shop from "@/models/User";

// =========================================
// 1. ایجاد سفارش جدید
// =========================================
export async function createOrder(
  shippingMethod,
  selectedAddress,
  prev,
  formData,
) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session?.user?.id) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const userId = session.user.id;

    const cart = await Cart.findOne({ userId }).populate("items.productId");

    if (!cart || !cart.items.length === 0) {
      return { success: false, message: "سبد خرید شما خالی است" };
    }

    const productsInCart = cart?.items || [];

    const addressList = await User_Shop.findById(userId).select("addresses");

    const address = addressList?.addresses?.find(
      (i) => i._id.toString() === selectedAddress,
    );

    if (!address) return { success: false, message: "لطفا آدرس را وارد کنید" };

    const form = {
      shippingAddress: address,
      paymentMethod: formData.get("paymentMethod"),
      shippingMethod: formData.get("shippingMethod"),
      couponCode: formData.get("couponCode") || null,
      notes: formData.get("notes") || null,
    };

    const validateFields = checkoutSchema.safeParse(form);
    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.format(),
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const totalPrice = productsInCart.reduce(
      (total, item) =>
        total +
        (item.productId.finalPrice || item.productId.price) * item.quantity,
      0,
    );

    let discountAmount = 0;
    let appliedCoupon = null;

    if (form.couponCode) {
      const couponResult = await validateCoupon(form.couponCode);
      if (couponResult.valid) {
        discountAmount = Math.round((totalPrice * couponResult.percent) / 100);
        appliedCoupon = form.couponCode;
        // افزایش شمارنده استفاده
        await Coupon.findOneAndUpdate(
          { code: appliedCoupon },
          { $inc: { used: 1 } },
        );
      }
    }

    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    const order = await Order.create({
      userId: session.user.id,
      products: productsInCart.map((item) => ({
        productId: item.productId._id,
        name: item.productId.name,
        quantity: item.quantity,
        price: item.productId.finalPrice || item.productId.price,
      })),
      shippingAddress: form.shippingAddress,
      shippingMethod: form.shippingMethod,
      shippingCost: shippingMethod,
      paymentMethod: form.paymentMethod,
      couponCode: appliedCoupon,
      notes: form.notes || null,
      orderNumber,
      subtotal: totalPrice,
      status: "pending",
      discountAmount,
      totalPrice: totalPrice + shippingMethod - discountAmount,
    });

    // کاهش موجودی محصولات
    for (const item of productsInCart) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    await Cart.deleteOne({ userId });

    revalidatePath("/cart");
    revalidatePath("/");

    return {
      success: true,
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      message: "سفارش با موفقیت ایجاد شد",
    };
  } catch (error) {
    console.error("Order creation error:", error);
    return {
      success: false,
      message: "خطا در ایجاد سفارش. لطفاً دوباره تلاش کنید",
    };
  }
}

// =========================================
// 2. دریافت تمام سفارشات کاربر
// =========================================
export async function getUserOrders() {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const orders = await Order.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      orders: orders,
    };
  } catch (error) {
    console.error("Get orders error:", error);
    return { success: false, message: "خطا در دریافت سفارشات" };
  }
}

// =========================================
// 3. دریافت سفارش به آیدی
// =========================================
export async function getOrderById(orderId) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const order = await Order.findById(orderId).populate(
      "products.productId",
      "name price images",
    );

    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    // بررسی اینکه سفارش متعلق به کاربر باشد
    if (order.userId.toString() !== session.user.id) {
      return { success: false, message: "دسترسی رد شد" };
    }

    return {
      success: true,
      order: order,
    };
  } catch (error) {
    console.error("Get order by ID error:", error);
    return { success: false, message: "خطا در دریافت سفارش" };
  }
}

// =========================================
// 4. بروزرسانی وضعیت سفارش (Admin)
// =========================================
export async function updateOrderStatus(orderId, status) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status, updatedAt: new Date() },
      { new: true, runValidators: true },
    );

    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    revalidatePath("/panel/orders");

    return {
      success: true,
      message: "وضعیت سفارش بروزرسانی شد",
      order,
    };
  } catch (error) {
    console.error("Update order status error:", error);
    return { success: false, message: "خطا در بروزرسانی سفارش" };
  }
}

// =========================================
// 5. بروزرسانی وضعیت پرداخت
// =========================================
export async function updatePaymentStatus(
  orderId,
  paymentStatus,
  transactionId,
) {
  try {
    await connectDB();

    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus,
        transactionId: transactionId || null,
        updatedAt: new Date(),
      },
      { new: true, runValidators: true },
    );

    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    revalidatePath("/panel/orders");

    return {
      success: true,
      message: "وضعیت پرداخت بروزرسانی شد",
      order,
    };
  } catch (error) {
    console.error("Update payment status error:", error);
    return { success: false, message: "خطا در بروزرسانی وضعیت پرداخت" };
  }
}

// =========================================
// 6. اضافه کردن شماره پیگیری
// =========================================
export async function addTrackingNumber(orderId, trackingNumber) {
  try {
    await connectDB();

    const order = await Order.findByIdAndUpdate(
      orderId,
      { trackingNumber, status: "shipped" },
      { new: true, runValidators: true },
    );

    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    revalidatePath("/panel/orders");
    return {
      success: true,
      message: "شماره پیگیری اضافه شد",
      order,
    };
  } catch (error) {
    console.error("Add tracking number error:", error);
    return { success: false, message: "خطا در اضافه کردن شماره پیگیری" };
  }
}

// =========================================
// 7. دریافت تمام سفارشات (برای Admin)
// =========================================
export async function getAllOrders(page = 1, limit = 20, filter) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const skip = (page - 1) * limit;

    const query = {};
    if (filter?.status) query.status = filter.status;
    if (filter?.paymentStatus) query.paymentStatus = filter.paymentStatus;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(query);

    return {
      success: true,
      orders: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get all orders error:", error);
    return { success: false, message: "خطا در دریافت سفارشات" };
  }
}

// =========================================
// 8. لغو سفارش
// =========================================
export async function cancelOrder(orderId, reason) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    if (order.userId.toString() !== session.user.id) {
      return { success: false, message: "دسترسی رد شد" };
    }

    if (order.status !== "pending" && order.status !== "confirmed") {
      return {
        success: false,
        message: "فقط سفارشات معلق می‌توانند لغو شوند",
      };
    }

    // بازگرداندن موجودی محصولات
    for (const product of order.products) {
      await Product.findByIdAndUpdate(product.productId, {
        $inc: { stock: product.quantity },
      });
    }

    // بروزرسانی سفارش
    order.status = "cancelled";
    order.adminNotes = reason || "لغو شده توسط کاربر";
    await order.save();

    revalidatePath("/orders");

    return {
      success: true,
      message: "سفارش با موفقیت لغو شد",
      order,
    };
  } catch (error) {
    console.error("Cancel order error:", error);
    return { success: false, message: "خطا در لغو سفارش" };
  }
}

export async function setCouponCode(orderId) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }
  } catch (error) {}
}
