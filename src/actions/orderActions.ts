//@ts-nocheck
"use server";

import connectDB from "@/utils/connectDB";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import Coupon from "@/models/Coupon";
import User_Shop from "@/models/User";
import Wallet from "@/models/Wallet";
import Product from "@/models/Product";
import ShippingMethod from "@/models/ShippingMethod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import { checkoutSchema } from "@/lib/validation";
import { validateCoupon } from "./couponActions";
import { decreaseWalletBalance } from "./walletActions";
import { sendOrderConfirmationEmail } from "./emailActions";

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

export async function createOrder(selectedAddressId, prev, formData) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    if (!selectedAddressId) {
      return { success: false, message: "لطفا یک آدرس معتبر انتخاب کنید" };
    }

    const [cart, allUserAddresses] = await Promise.all([
      Cart.findOne({ userId }).populate("items.productId"),
      User_Shop.findOne(
        { _id: userId, "addresses._id": selectedAddressId },
        { "addresses.$": 1 },
      ).lean(),
    ]);

    if (!cart || cart.items.length === 0)
      return { success: false, message: "سبد خرید شما خالی است" };

    const address = allUserAddresses?.addresses?.[0];

    if (!address)
      return { success: false, message: "لطفا یک آدرس معتبر وارد کنید" };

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

    const selectedShippingMethod = await ShippingMethod.findOne({
      value: form.shippingMethod,
    }).lean();

    if (!selectedShippingMethod) {
      return { success: false, message: "روش ارسال معتبر نیست" };
    }

    const shippingCost = Number(selectedShippingMethod.price || 0);

    let totalPrice = 0;
    for (const item of cart.items) {
      if (item.productId.stock < item.quantity) {
        return {
          success: false,
          message: `موجودی محصول "${item.productId.name}" کافی نیست`,
        };
      }
      totalPrice +=
        (item.productId.finalPrice || item.productId.price) * item.quantity;
    }

    let discountAmount = 0;
    let appliedCoupon = null;

    if (form.couponCode) {
      const couponResult = await validateCoupon(form.couponCode);
      if (couponResult.valid) {
        discountAmount = Math.round((totalPrice * couponResult.percent) / 100);
        appliedCoupon = form.couponCode;
      }
    }

    const orderTotalAmount = totalPrice + shippingCost - discountAmount;

    // پرداخت از کیف پول: بررسی کفایت موجودی قبل از ساخت سفارش
    if (form.paymentMethod === "wallet") {
      const wallet = await Wallet.findOne({ userId });
      if (!wallet || wallet.balance < orderTotalAmount) {
        return {
          success: false,
          message: "موجودی کیف پول شما برای پرداخت این سفارش کافی نیست",
        };
      }
    }

    await Order.deleteMany({
      userId,
      paymentStatus: "pending",
      status: "pending",
    });

    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    const order = await Order.create({
      userId,
      products: cart.items.map((item) => ({
        productId: item.productId._id,
        name: item.productId.name,
        quantity: item.quantity,
        price: item.productId.finalPrice || item.productId.price,
      })),
      shippingAddress: form.shippingAddress,
      shippingMethod: selectedShippingMethod.value,
      shippingCost,
      paymentMethod: form.paymentMethod,
      couponCode: appliedCoupon,
      notes: form.notes || null,
      orderNumber,
      subtotal: totalPrice,
      status: "pending",
      paymentStatus: form.paymentMethod === "wallet" ? "paid" : "pending",
      discountAmount,
      totalPrice: orderTotalAmount,
      statusHistory: [{ status: "pending", changedAt: new Date() }],
    });

    // ─── پرداخت از کیف پول: کسر آنی موجودی و نهایی‌سازی سفارش ───
    if (form.paymentMethod === "wallet") {
      try {
        await decreaseWalletBalance(
          userId,
          order.totalPrice,
          "payment",
          `پرداخت سفارش ${order.orderNumber}`,
          { orderId: order._id },
        );
      } catch (walletError) {
        await Order.findByIdAndDelete(order._id);
        return {
          success: false,
          message: "موجودی کیف پول شما برای پرداخت این سفارش کافی نیست",
        };
      }

      const productsForStockUpdate = cart.items.map((item) => ({
        productId: item.productId._id,
        quantity: item.quantity,
      }));

      await applyStockAndCoupon(
        productsForStockUpdate,
        order._id,
        appliedCoupon,
      );
      await Cart.deleteOne({ userId });

      try {
        const userInfo = await User_Shop.findById(userId).select("email name");
        if (userInfo?.email) {
          await sendOrderConfirmationEmail(
            {
              orderNumber: order.orderNumber,
              products: order.products,
              subtotal: order.subtotal,
              discountAmount: order.discountAmount,
              shippingCost: order.shippingCost,
              totalPrice: order.totalPrice,
              shippingAddress: order.shippingAddress,
            },
            userInfo.email,
          );
        }
      } catch (emailError) {
        console.error("Order confirmation email failed silently:", emailError);
      }

      revalidatePath("/dashboard/orders");
      revalidatePath("/dashboard/wallet");

      return {
        success: true,
        redirect: false,
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
      };
    }

    // ─── پرداخت از درگاه (زرین‌پال) ───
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
  } catch (error) {
    console.error("createOrder error:", error);
    return {
      success: false,
      message: "خطا در ایجاد سفارش. لطفاً دوباره تلاش کنید",
    };
  }
}

// export async function createOrder(selectedAddressId, prev, formData) {
//   try {
//     await connectDB();

//     console.log({ selectedAddressId, prev, formData });

//     const session = await getServerSession(authOptions);
//     const userId = session?.user?.id;

//     if (!userId) {
//       return { success: false, message: "ابتدا وارد شوید" };
//     }

//     if (!selectedAddressId) {
//       return { success: false, message: "لطفا یک آدرس معتبر انتخاب کنید" };
//     }

//     const [cart, allUserAddresses] = await Promise.all([
//       Cart.findOne({ userId }).populate("items.productId"),
//       User_Shop.findOne(
//         { _id: userId, "addresses._id": selectedAddressId },
//         { "addresses.$": 1 },
//       ).lean(),
//     ]);

//     if (!cart || cart.items.length === 0)
//       return { success: false, message: "سبد خرید شما خالی است" };

//     const address = allUserAddresses?.addresses?.[0];

//     if (!address)
//       return { success: false, message: "لطفا یک آدرس معتبر وارد کنید" };

//     // آماده‌سازی و اعتبارسنجی فرم
//     const form = {
//       shippingAddress: address,
//       paymentMethod: formData.get("paymentMethod"),
//       shippingMethod: formData.get("shippingMethod"),
//       couponCode: formData.get("couponCode") || null,
//       notes: formData.get("notes") || null,
//     };

//     const validateFields = checkoutSchema.safeParse(form);
//     if (!validateFields.success) {
//       return {
//         success: false,
//         errors: validateFields.error.format(),
//         message: "لطفا خطاهای مشخص شده را اصلاح کنید",
//       };
//     }

//     if (form.paymentMethod !== "card") {
//       return { success: false, message: "روش پرداخت انتخاب شده معتبر نیست" };
//     }

//     // دریافت روش ارسال
//     const selectedShippingMethod = await ShippingMethod.findOne({
//       value: form.shippingMethod,
//     }).lean();

//     if (!selectedShippingMethod) {
//       return { success: false, message: "روش ارسال معتبر نیست" };
//     }

//     const shippingCost = Number(selectedShippingMethod.price || 0);

//     // بررسی موجودی کافی قبل از هرکاری
//     let totalPrice = 0;
//     for (const item of cart.items) {
//       if (item.productId.stock < item.quantity) {
//         return {
//           success: false,
//           message: `موجودی محصول "${item.productId.name}" کافی نیست`,
//         };
//       }
//       totalPrice +=
//         (item.productId.finalPrice || item.productId.price) * item.quantity;
//     }

//     // اعتبارسنجی کد تخفیف - هنوز مصرف (used++) نمی‌شود
//     let discountAmount = 0;
//     let appliedCoupon = null;

//     if (form.couponCode) {
//       const couponResult = await validateCoupon(form.couponCode);
//       if (couponResult.valid) {
//         discountAmount = Math.round((totalPrice * couponResult.percent) / 100);
//         appliedCoupon = form.couponCode;
//       }
//     }

//     await Order.deleteMany({
//       userId,
//       paymentStatus: "pending",
//       status: "pending",
//     });

//     const orderNumber = `ORD-${Date.now()}-${Math.random()
//       .toString(36)
//       .substr(2, 9)
//       .toUpperCase()}`;

//     const order = await Order.create({
//       userId,
//       products: cart.items.map((item) => ({
//         productId: item.productId._id,
//         name: item.productId.name,
//         quantity: item.quantity,
//         price: item.productId.finalPrice || item.productId.price,
//       })),
//       shippingAddress: form.shippingAddress,
//       shippingMethod: selectedShippingMethod.value,
//       shippingCost,
//       paymentMethod: form.paymentMethod,
//       couponCode: appliedCoupon,
//       notes: form.notes || null,
//       orderNumber,
//       subtotal: totalPrice,
//       status: "pending",
//       paymentStatus: "pending",
//       discountAmount,
//       totalPrice: totalPrice + shippingCost - discountAmount,
//       statusHistory: [{ status: "pending", changedAt: new Date() }],
//     });

//     // پرداخت آنلاین: فقط سفارش با وضعیت pending ساخته می‌شود.
//     // کاهش موجودی، مصرف کوپن و خالی‌کردن سبد خرید در callback درگاه (verify) انجام می‌شود.
//     if (form.paymentMethod === "card") {
//       try {
//         const { requestPayment } = await import("@/utils/zarinpal");

//         const paymentResult = await requestPayment(
//           order.totalPrice,
//           `پرداخت سفارش ${orderNumber}`,
//           order._id.toString(),
//         );

//         if (!paymentResult.success) {
//           await Order.findByIdAndDelete(order._id);
//           return { success: false, message: "خطا در اتصال به درگاه پرداخت" };
//         }

//         return {
//           success: true,
//           redirect: true,
//           paymentUrl: paymentResult.paymentUrl,
//           orderId: order._id.toString(),
//           orderNumber: order.orderNumber,
//         };
//       } catch (paymentError) {
//         console.error("requestPayment error:", paymentError);
//         await Order.findByIdAndDelete(order._id);
//         return {
//           success: false,
//           message:
//             "خطا در اتصال به درگاه پرداخت. اتصال اینترنت خود را بررسی کنید",
//         };
//       }
//     }
//   } catch (error) {
//     console.error("createOrder error:", error);
//     return {
//       success: false,
//       message: "خطا در ایجاد سفارش. لطفاً دوباره تلاش کنید",
//     };
//   }
// }

// کاهش موجودی، ثبت آمار فروش و مصرف کد تخفیف
// این تابع فقط زمانی صدا زده می‌شود که پرداخت قطعی شده (COD) یا در callback verify پرداخت آنلاین

export async function applyStockAndCoupon(
  productsInCart,
  orderId,
  appliedCoupon,
) {
  try {
    const updatePromises = productsInCart.map((item) =>
      Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity, totalSold: item.quantity },
        $push: {
          salesHistory: {
            orderId,
            quantity: item.quantity,
            soldAt: new Date(),
          },
        },
      }),
    );

    // اگر کوپن وجود داشت، پرامیس آن را هم به لیست اضافه می‌کنیم
    if (appliedCoupon) {
      updatePromises.push(
        Coupon.findOneAndUpdate({ code: appliedCoupon }, { $inc: { used: 1 } }),
      );
    }

    // تمام آپدیت‌ها به صورت موازی (Parallel) انجام می‌شوند
    await Promise.all(updatePromises);
  } catch (error) {
    console.error("Error in applyStockAndCoupon:", error);
  }
}

// ─────────────────────────────────────────
// User: لغو سفارش
// آماده برای استفاده در UserOrdersPage.tsx
// ─────────────────────────────────────────

export async function cancelOrder(orderId, cancelReason, description) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const isAdmin = session?.user?.role === "ADMIN";
    const userId = session?.user?.id;

    const cancelledBy = isAdmin
      ? "ADMIN"
      : session?.user?.role === "USER"
        ? "USER"
        : null;

    if (!userId) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    if (!isAdmin && order.userId.toString() !== userId) {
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
    if (order.paymentStatus === "paid") {
      for (const product of order.products) {
        const p = await Product.findById(product.productId);

        if (p) {
          const newTotalSold = Math.max(
            0,
            (p.totalSold || 0) - product.quantity,
          );

          await Product.findByIdAndUpdate(product.productId, {
            $inc: { stock: product.quantity },
            $set: { totalSold: newTotalSold },
            $pull: { salesHistory: { orderId: order._id } },
          });
        }
      }
    }

    if (order.paymentStatus === "paid" && order.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: order.couponCode, used: { $gt: 0 } },
        { $inc: { used: -1 } },
      );
    }

    order.status = "cancelled";
    order.cancelReason = cancelReason;
    order.cancelDescription = description;
    order.whoCancelled = cancelledBy;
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
