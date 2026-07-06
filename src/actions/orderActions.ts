//@ts-nocheck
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

// ─────────────────────────────────────────
// helpers
// ─────────────────────────────────────────
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session?.user?.role !== "ADMIN") {
    const error = new Error("شما دسترسی لازم برای این عملیات را ندارید");
    error.isAuthError = true;
    throw error;
  }
}

const serialize = (data) => JSON.parse(JSON.stringify(data));

// ─────────────────────────────────────────
// Admin: لیست سفارشات با فیلتر و صفحه‌بندی
// استفاده: panel/orders/page.tsx
// ─────────────────────────────────────────
export async function getOrders({ page = 1, status = "", search = "" } = {}) {
  try {
    await connectDB();
    await requireAdmin();

    const limit = 10;
    const skip = (page - 1) * limit;
    const query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "shippingAddress.title": { $regex: search, $options: "i" } },
        { "shippingAddress.phoneNumber": { $regex: search, $options: "i" } },
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .populate("userId", "name email _id")
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
    ]);

    return {
      orders: serialize(orders),
      totalPages: Math.ceil(total / limit),
      total,
    };
  } catch (error) {
    console.error("getOrders error:", error);
    if (error.isAuthError) throw error;
    throw new Error("در فرایند دریافت سفارش ها خطایی رخ داد");
  }
}

// ─────────────────────────────────────────
// Admin: جزئیات یک سفارش
// استفاده: panel/orders/[orderId]/page.tsx
// ─────────────────────────────────────────
export async function getOrderById(id) {
  try {
    await connectDB();
    await requireAdmin();

    const order = await Order.findById(id)
      .populate("userId", "name _id email")
      .lean();
    return serialize(order);
  } catch (error) {
    console.error("getOrderById error:", error);
    if (error.isAuthError) throw error;
    throw new Error("در فرایند دریافت سفارش خطایی رخ داد");
  }
}

// ─────────────────────────────────────────
// Admin: تغییر وضعیت سفارش
// استفاده: OrdersPage.tsx، OrderDetailPage.tsx
// ─────────────────────────────────────────

export async function updateOrderStatus(id, status) {
  const STATUS_ORDER = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
  ];

  try {
    await connectDB();
    await requireAdmin();

    const order = await Order.findById(id);
    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    const currentIndex = STATUS_ORDER.indexOf(order.status);
    const newIndex = STATUS_ORDER.indexOf(status);

    // اگر وضعیت جدید به عقب برگرده (مثلا از "ارسال شده" به "در انتظار")
    // باید تاریخچه مراحل بعد از وضعیت جدید حذف بشه چون دیگه معتبر نیستن
    if (newIndex !== -1 && currentIndex !== -1 && newIndex < currentIndex) {
      order.statusHistory = order.statusHistory.filter((h) => {
        const historyIndex = STATUS_ORDER.indexOf(h.status);
        return historyIndex !== -1 && historyIndex <= newIndex;
      });
    }

    order.status = status;

    // فقط اگر این وضعیت قبلا در تاریخچه ثبت نشده، رکورد جدید اضافه کن
    const alreadyExists = order.statusHistory.some((h) => h.status === status);
    if (!alreadyExists) {
      order.statusHistory.push({ status, changedAt: new Date() });
    }

    await order.save();

    revalidatePath("/panel/orders");
    revalidatePath("/dashboard/orders");
    revalidatePath(`/panel/orders/${id}`);
    return { success: true, message: "وضعیت سفارش بروز شد" };
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    if (error.isAuthError)
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    return {
      success: false,
      message: "در فرایند بروزرسانی وضعیت سفارش خطایی رخ داد",
    };
  }
}

// ─────────────────────────────────────────
// User: ثبت سفارش جدید
// استفاده: CheckoutPage.tsx
// ─────────────────────────────────────────
export async function createOrder(
  shippingMethod,
  selectedAddressId,
  prev,
  formData,
) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const cart = await Cart.findOne({ userId }).populate("items.productId");

    if (!cart || cart.items.length === 0) {
      return { success: false, message: "سبد خرید شما خالی است" };
    }

    const productsInCart = cart.items;

    const allUserAddresses = await User_Shop.findOne(
      { _id: userId, "addresses._id": selectedAddressId },
      { "addresses.$": 1 },
    ).lean();

    const address = allUserAddresses?.addresses?.[0];

    if (!address) {
      return { success: false, message: "لطفا یک آدرس معتبر وارد کنید" };
    }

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

    if (form.paymentMethod !== "card") {
      return { success: false, message: "روش پرداخت انتخاب شده معتبر نیست" };
    }

    // بررسی موجودی کافی قبل از هرکاری
    for (const item of productsInCart) {
      if (item.productId.stock < item.quantity) {
        return {
          success: false,
          message: `موجودی محصول "${item.productId.name}" کافی نیست`,
        };
      }
    }

    const totalPrice = productsInCart.reduce(
      (total, item) =>
        total +
        (item.productId.finalPrice || item.productId.price) * item.quantity,
      0,
    );

    // اعتبارسنجی کد تخفیف - هنوز مصرف (used++) نمی‌شود
    let discountAmount = 0;
    let appliedCoupon = null;

    if (form.couponCode) {
      const couponResult = await validateCoupon(form.couponCode);
      if (couponResult.valid) {
        discountAmount = Math.round((totalPrice * couponResult.percent) / 100);
        appliedCoupon = form.couponCode;
      }
    }

    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    const order = await Order.create({
      userId,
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
      paymentStatus: "pending",
      discountAmount,
      totalPrice: totalPrice + shippingMethod - discountAmount,
      statusHistory: [{ status: "pending", changedAt: new Date() }],
    });

    // پرداخت آنلاین: فقط سفارش با وضعیت pending ساخته می‌شود.
    // کاهش موجودی، مصرف کوپن و خالی‌کردن سبد خرید در callback درگاه (verify) انجام می‌شود.
    if (form.paymentMethod === "card") {
      try {
        const { requestPayment } = await import("@/utils/zarinpal");

        const paymentResult = await requestPayment(
          order.totalPrice,
          `پرداخت سفارش ${orderNumber}`,
          order._id.toString(),
        );

        if (!paymentResult.success) {
          await Order.findByIdAndDelete(order._id);
          return { success: false, message: "خطا در اتصال به درگاه پرداخت" };
        }

        return {
          success: true,
          redirect: true,
          paymentUrl: paymentResult.paymentUrl,
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
        };
      } catch (paymentError) {
        console.error("requestPayment error:", paymentError);
        await Order.findByIdAndDelete(order._id);
        return {
          success: false,
          message:
            "خطا در اتصال به درگاه پرداخت. اتصال اینترنت خود را بررسی کنید",
        };
      }
    }
  } catch (error) {
    console.error("createOrder error:", error);
    return {
      success: false,
      message: "خطا در ایجاد سفارش. لطفاً دوباره تلاش کنید",
    };
  }
}

// کاهش موجودی، ثبت آمار فروش و مصرف کد تخفیف
// این تابع فقط زمانی صدا زده می‌شود که پرداخت قطعی شده (COD) یا در callback verify پرداخت آنلاین
export async function applyStockAndCoupon(
  productsInCart,
  orderId,
  appliedCoupon,
) {
  for (const item of productsInCart) {
    await Product.findByIdAndUpdate(item.productId._id, {
      $inc: { stock: -item.quantity, totalSold: item.quantity },
      $push: {
        salesHistory: {
          orderId,
          quantity: item.quantity,
          soldAt: new Date(),
        },
      },
    });
  }

  if (appliedCoupon) {
    await Coupon.findOneAndUpdate(
      { code: appliedCoupon },
      { $inc: { used: 1 } },
    );
  }
}

// ─────────────────────────────────────────
// User: لغو سفارش
// آماده برای استفاده در UserOrdersPage.tsx
// ─────────────────────────────────────────

export async function cancelOrder(
  orderId,
  cancelReason,
  description,
  whoCancelled,
) {
  try {
    await connectDB();

    if (whoCancelled === "ADMIN") await requireAdmin();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    if (order.userId.toString() !== session.user.id) {
      return { success: false, message: "دسترسی رد شد" };
    }

    if (!["pending", "confirmed"].includes(order.status)) {
      return {
        success: false,
        message:
          "وضعیت سفارش شما تغییر کرده است صفحه را دوباره بارگزاری کنید. فقط سفارشات در انتظار یا تایید شده قابل لغو هستند",
      };
    }

    if (!cancelReason || (cancelReason === "other" && !description))
      return {
        success: false,
        message: "لطفا یک دلیل برای لغو سفارش مشخص کنید",
      };

    // بازگرداندن موجودی محصولات
    for (const product of order.products) {
      const p = await Product.findById(product.productId);
      if (p) {
        const newTotalSold = Math.max(0, (p.totalSold || 0) - product.quantity);
        await Product.findByIdAndUpdate(product.productId, {
          $inc: { stock: product.quantity },
          $set: { totalSold: newTotalSold },
          $pull: { salesHistory: { orderId: order._id } },
        });
      }
    }

    order.status = "cancelled";
    order.cancelReason = cancelReason;
    order.cancelDescription = description;
    order.whoCancelled = whoCancelled;
    order.statusHistory.push({ status: "cancelled", changedAt: new Date() });

    await order.save();

    revalidatePath("/dashboard/orders");
    revalidatePath("/panel/orders");

    return { success: true, message: "سفارش با موفقیت لغو شد" };
  } catch (error) {
    console.error("cancelOrder error:", error);
    if (error.isAuthError)
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    return { success: false, message: "خطا در لغو سفارش" };
  }
}

// ─────────────────────────────────────────
// عمومی: پیگیری سفارش با شماره سفارش (بدون نیاز به لاگین)
// فقط اطلاعات غیر حساس برگردانده می‌شود (بدون آدرس کامل و تلفن)
// استفاده: app/(home)/tracking
// ─────────────────────────────────────────
export async function trackOrder(previousState, formData) {
  try {
    await connectDB();

    const orderNumber = formData.get("orderNumber")?.toString().trim();

    if (!orderNumber) {
      return { success: false, message: "لطفا شماره سفارش را وارد کنید" };
    }

    const order = await Order.findOne({ orderNumber })
      .select(
        "orderNumber status statusHistory createdAt products totalPrice subtotal shippingCost discountAmount paymentStatus",
      )
      .lean();

    if (!order) {
      return { success: false, message: "سفارشی یافت نشد" };
    }

    return { success: true, order: serialize(order) };
  } catch (error) {
    console.error("trackOrder error:", error);
    return { success: false, message: "خطایی در فرایند پیگیری سفارش رخ داد" };
  }
}
