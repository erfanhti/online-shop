"use server";

import mongoose, { Types, type HydratedDocument } from "mongoose";
import connectDB from "@/utils/connectDB";
import Order, { type IOrder, type OrderStatus } from "@/models/Order";
import Cart from "@/models/Cart";
import Coupon from "@/models/Coupon";
import User_Shop from "@/models/User";
import z from "zod";
import Wallet from "@/models/Wallet";
import Product from "@/models/Product";
import ShippingMethod from "@/models/ShippingMethod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import { checkoutSchema } from "@/lib/validation";
import { validateCoupon } from "./couponActions";
import { decreaseWalletBalance, increaseWalletBalance } from "./walletActions";
import { sendOrderConfirmationEmail } from "./emailActions";
import { requireAdmin } from "@/utils/requireAdminFn";
import { isAuthError, isInsufficientBalanceError } from "@/utils/errorHelpers";
import type { ICart } from "@/models/Cart";
import type { IProduct } from "@/models/Product";
import { runTransaction } from "@/utils/dbTransaction";
import type { ClientSession } from "mongoose";
import { escapeRegex } from "@/utils/sanitizeRegex";
import { createNotification } from "@/utils/createNotification";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

interface GetOrdersParams {
  skip: number;
  limit: number;
  status?: string;
  search?: string;
}

type PopulatedCart = ICart<HydratedDocument<IProduct>>;

async function notifyOrderAdmins(orderId: string, orderNumber: string, type: "new_order" | "payment_received") {
  const admins = await User_Shop.find({ role: "ADMIN" }).select("_id").lean();
  await Promise.all(admins.map((admin) => createNotification({
    recipientId: admin._id.toString(),
    type,
    title: type === "new_order" ? "سفارش جدید دریافت شد" : "پرداخت جدید دریافت شد",
    message: `سفارش ${orderNumber}`,
    href: `/panel/orders/${orderId}`,
    entityType: "order",
    entityId: orderId,
    eventKey: `${type}:${orderId}:${admin._id.toString()}`,
  })));
}

// ─────────────────────────────────────────
// Admin: لیست سفارشات با فیلتر و صفحه‌بندی
// استفاده: panel/orders/page.tsx
// ─────────────────────────────────────────
export async function getOrders({
  skip,
  limit,
  status = "",
  search = "",
}: GetOrdersParams) {
  try {
    await connectDB();
    await requireAdmin();

    const query: Record<string, unknown> = {};

    if (status) query.status = status;

    if (search.trim()) {
      const searchRegex = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };

      const users = await User_Shop.find({
        name: searchRegex,
      })
        .select("_id")
        .lean();

      const userIds = users.map((user) => user._id);

      query.$or = [
        {
          orderNumber: searchRegex,
        },
        {
          "shippingAddress.phoneNumber": searchRegex,
        },
        {
          userId: {
            $in: userIds,
          },
        },
      ];
    }

    const [orders, totalOrders] = await Promise.all([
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
      totalPages: Math.ceil(totalOrders / limit),
      totalOrders,
    };
  } catch (error) {
    console.error("getOrders error:", error);
    if (isAuthError(error)) throw new Error("خطا در احراز هویت شما");
    throw new Error("در فرایند دریافت سفارش ها خطایی رخ داد");
  }
}

// ─────────────────────────────────────────
// Admin: جزئیات یک سفارش
// استفاده: panel/orders/[orderId]/page.tsx
// ─────────────────────────────────────────
export async function getOrderById(id: string) {
  try {
    await connectDB();
    await requireAdmin();

    if (!mongoose.isValidObjectId(id)) return null;
    const order = await Order.findById(id)
      .populate("userId", "name _id email")
      .lean();
    return serialize(order);
  } catch (error) {
    console.error("getOrderById error:", error);
    if (isAuthError(error)) throw new Error("خطا در احراز هویت شما");
    throw new Error("در فرایند دریافت سفارش خطایی رخ داد");
  }
}

// ─────────────────────────────────────────
// Admin: تغییر وضعیت سفارش
// استفاده: OrdersPage.tsx، OrderDetailPage.tsx
// ─────────────────────────────────────────

interface UpdateOrderStatusResult {
  success: boolean;
  message: string;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<UpdateOrderStatusResult> {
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

    if (!mongoose.isValidObjectId(id) || status === "cancelled") {
      return { success: false, message: "وضعیت یا شناسه سفارش نامعتبر است" };
    }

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

    await createNotification({
      recipientId: order.userId.toString(),
      type: "order_status_changed",
      title: "وضعیت سفارش به‌روزرسانی شد",
      message: `وضعیت سفارش ${order.orderNumber}: ${status}`,
      href: `/order/${order._id.toString()}`,
      entityType: "order",
      entityId: order._id.toString(),
      eventKey: `order-status:${order._id.toString()}:${status}:${order.updatedAt?.getTime() ?? Date.now()}`,
    });

    revalidatePath("/panel/orders");
    revalidatePath("/dashboard/orders");
    revalidatePath(`/panel/orders/${id}`);
    return { success: true, message: "وضعیت سفارش بروز شد" };
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    if (isAuthError(error))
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

interface CreateOrderValidationError {
  success: false;
  message: string;
  errors?: z.inferFormattedError<typeof checkoutSchema>;
  actionId?: string | null;
}

interface CreateOrderSuccess {
  success: true;
  redirect: boolean;
  paymentUrl?: string;
  orderId: string;
  orderNumber: string;
  actionId?: string | null;
}

export type CreateOrderResult = CreateOrderValidationError | CreateOrderSuccess;

async function createOrderInternal(
  selectedAddressId: string,
  _prev: CreateOrderResult | null,
  formData: FormData,
): Promise<CreateOrderResult> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    const checkoutKey = formData.get("checkoutKey")?.toString().trim();
    if (!checkoutKey || !z.string().uuid().safeParse(checkoutKey).success) {
      return { success: false, message: "شناسه پرداخت نامعتبر است" };
    }

    const previousOrder = await Order.findOne({ userId, checkoutKey });
    if (previousOrder) {
      if (previousOrder.paymentStatus === "paid") {
        return {
          success: true,
          redirect: false,
          orderId: previousOrder._id.toString(),
          orderNumber: previousOrder.orderNumber,
        };
      }
      if (
        previousOrder.paymentStatus === "pending" &&
        previousOrder.authority
      ) {
        return {
          success: true,
          redirect: true,
          paymentUrl: `https://sandbox.zarinpal.com/pg/StartPay/${previousOrder.authority}`,
          orderId: previousOrder._id.toString(),
          orderNumber: previousOrder.orderNumber,
        };
      }
      return {
        success: false,
        message: "این درخواست پرداخت در حال پردازش است",
      };
    }

    if (!selectedAddressId) {
      return { success: false, message: "لطفا یک آدرس معتبر انتخاب کنید" };
    }

    const [cart, allUserAddresses] = await Promise.all([
      Cart.findOne({ userId }).populate(
        "items.productId",
      ) as unknown as Promise<PopulatedCart | null>,
      User_Shop.findOne(
        { _id: userId, "addresses._id": selectedAddressId },
        { "addresses.$": 1 },
      ).lean(),
    ]);

    if (!cart || cart.items.length === 0)
      return { success: false, message: "سبد خرید شما خالی است" };

    const invalidProduct = cart.items.find(
      (item) => !item.productId || !item.productId.isActive,
    );
    if (invalidProduct) {
      await Cart.findByIdAndUpdate(cart._id, {
        $pull: { items: { productId: invalidProduct.productId._id } },
      });
      return {
        success: false,
        message:
          "یکی از محصولات سبد خرید دیگر موجود نیست؛ لطفاً سبد خرید را بررسی کنید",
      };
    }

    const address = allUserAddresses?.addresses?.[0];

    if (!address)
      return { success: false, message: "لطفا یک آدرس معتبر وارد کنید" };

    const form = {
      shippingAddress: address,
      paymentMethod: formData.get("paymentMethod"),
      shippingMethod: formData.get("shippingMethod"),
      couponCode: (formData.get("couponCode") as string) ?? null,
      notes: (formData.get("notes") as string) ?? null,
      checkoutKey,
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

    let shippingCost = Number(selectedShippingMethod.price ?? 0);

    let totalPrice = 0;
    for (const item of cart.items) {
      if (item.productId.stock < item.quantity) {
        return {
          success: false,
          message: `موجودی محصول "${item.productId.name}" کافی نیست`,
        };
      }
      totalPrice +=
        (item.productId.finalPrice ?? item.productId.price) * item.quantity;
    }

    let discountAmount = 0;
    let appliedCoupon: string | null = null;

    if (form.couponCode) {
      const couponResult = await validateCoupon(form.couponCode);
      if (couponResult.valid) {
        if (couponResult.type === "free_shipping") {
          shippingCost = 0;
        } else {
          discountAmount = Math.round(
            (totalPrice * (couponResult.percent ?? 0)) / 100,
          );
        }
        appliedCoupon = form.couponCode;
      }
    }

    const orderTotalAmount = totalPrice + shippingCost - discountAmount;

    const claimedCart = await Cart.findOneAndUpdate(
      {
        _id: cart._id,
        userId,
        $or: [
          { checkoutLockToken: checkoutKey },
          { checkoutLockToken: null },
          { checkoutLockToken: { $exists: false } },
          { checkoutLockExpiresAt: { $lte: new Date() } },
        ],
      },
      {
        $set: {
          checkoutLockToken: checkoutKey,
          checkoutLockExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      },
      { new: true },
    );
    if (!claimedCart) {
      return {
        success: false,
        message: "یک پرداخت دیگر برای سبد خرید شما در حال انجام است",
      };
    }

    // پرداخت از کیف پول: بررسی کفایت موجودی قبل از ساخت سفارش
    if (form.paymentMethod === "wallet") {
      const wallet = await Wallet.findOne({ userId });
      if (!wallet || wallet.balance < orderTotalAmount) {
        await Cart.updateOne(
          { _id: cart._id, checkoutLockToken: checkoutKey },
          { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
        );
        return {
          success: false,
          message: "موجودی کیف پول شما برای پرداخت این سفارش کافی نیست",
        };
      }
    }

    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    const orderData = {
      userId,
      products: cart.items.map((item) => ({
        productId: item.productId._id,
        name: item.productId.name,
        quantity: item.quantity,
        price: item.productId.finalPrice ?? item.productId.price,
        image: item.productId.images?.[0]?.url,
      })),
      shippingAddress: form.shippingAddress,
      shippingMethod: selectedShippingMethod.value,
      shippingCost,
      paymentMethod: form.paymentMethod,
      checkoutKey,
      couponCode: appliedCoupon,
      notes: form.notes || null,
      orderNumber,
      subtotal: totalPrice,
      status: "pending",
      paymentStatus: "pending",
      paymentExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
      discountAmount,
      totalPrice: orderTotalAmount,
      statusHistory: [{ status: "pending", changedAt: new Date() }],
    };
    let order!: HydratedDocument<IOrder>;

    // ─── پرداخت از کیف پول: کسر آنی موجودی و نهایی‌سازی سفارش ───
    if (form.paymentMethod === "wallet") {
      try {
        await runTransaction(async (session) => {
          const [createdOrder] = await Order.create([orderData], { session });
          order = createdOrder;
          await decreaseWalletBalance(
            userId,
            order.totalPrice,
            "payment",
            `پرداخت سفارش ${order.orderNumber}`,
            { orderId: new Types.ObjectId(order._id.toString()) },
            { session },
          );

          const productsForStockUpdate: StockUpdateItem[] = cart.items.map(
            (item) => ({
              productId: new Types.ObjectId(item.productId._id),
              quantity: item.quantity,
            }),
          );

          await Order.updateOne(
            { _id: order._id, paymentStatus: "pending", status: "pending" },
            { $set: { paymentStatus: "paid" } },
            { session },
          );
          await applyStockAndCoupon(
            productsForStockUpdate,
            new Types.ObjectId(order._id.toString()),
            appliedCoupon,
            session,
          );
          await Cart.deleteOne({ userId }, { session });
        });
      } catch (walletPaymentError) {
        if (order?._id) {
          await Order.deleteOne({ _id: order._id, paymentStatus: "pending" });
        }
        await Cart.updateOne(
          { _id: cart._id, checkoutLockToken: checkoutKey },
          { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
        );
        throw walletPaymentError;
      }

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
      await notifyOrderAdmins(order._id.toString(), order.orderNumber, "new_order");
      await notifyOrderAdmins(order._id.toString(), order.orderNumber, "payment_received");

      return {
        success: true,
        redirect: false,
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
      };
    }

    // ─── پرداخت از درگاه (زرین‌پال) ───
    try {
      order = await Order.create(orderData);
      const { requestPayment } = await import("@/utils/zarinpal");

      const paymentResult = await requestPayment(
        order.totalPrice,
        `پرداخت سفارش ${orderNumber}`,
        order._id.toString(),
      );

      if (!paymentResult.success || !paymentResult.authority) {
        if (order?._id) await Order.findByIdAndDelete(order._id);
        await Cart.updateOne(
          { _id: cart._id, checkoutLockToken: checkoutKey },
          { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
        );
        return { success: false, message: "خطا در اتصال به درگاه پرداخت" };
      }

      const authorityUpdate = await Order.updateOne(
        { _id: order._id, paymentStatus: "pending", status: "pending" },
        { $set: { authority: paymentResult.authority } },
      );
      if (authorityUpdate.matchedCount !== 1) {
        throw new Error("اطلاعات پرداخت نتوانست به سفارش متصل شود");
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
      if (order?._id) await Order.findByIdAndDelete(order._id);
      await Cart.updateOne(
        { _id: cart._id, checkoutLockToken: checkoutKey },
        { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
      );
      return {
        success: false,
        message:
          "خطا در اتصال به درگاه پرداخت. اتصال اینترنت خود را بررسی کنید",
      };
    }
  } catch (error) {
    console.error("createOrder error:", error);
    if (isInsufficientBalanceError(error)) {
      return {
        success: false,
        message:
          "موجودی کیف پول برای پرداخت سفارش کافی نیست. لطفاً کیف پول را شارژ کنید یا روش پرداخت دیگری انتخاب کنید",
      };
    }
    if (
      error instanceof Error &&
      error.message === "Insufficient product stock"
    ) {
      return {
        success: false,
        message:
          "موجودی یکی از محصولات هنگام ثبت سفارش تغییر کرده است. لطفاً سبد خرید را بررسی کنید",
      };
    }
    if (
      error instanceof Error &&
      error.message === "Discount coupon is no longer available"
    ) {
      return {
        success: false,
        message:
          "کد تخفیف هنگام نهایی‌سازی سفارش دیگر قابل استفاده نیست. لطفاً کد تخفیف را حذف و دوباره تلاش کنید",
      };
    }
    return {
      success: false,
      message: "خطا در ایجاد سفارش. لطفاً دوباره تلاش کنید",
    };
  }
}

export async function createOrder(
  selectedAddressId: string,
  previousState: CreateOrderResult | null,
  formData: FormData,
): Promise<CreateOrderResult> {
  const result = await createOrderInternal(selectedAddressId, previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

// ─────────────────────────────────────────
// کاهش موجودی، ثبت آمار فروش و مصرف کد تخفیف
// ─────────────────────────────────────────

interface RetryPaymentResult {
  success: boolean;
  paymentUrl?: string;
  message: string;
}

export async function retryOrderPayment(
  orderId: string,
): Promise<RetryPaymentResult> {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId)
      return { success: false, message: "ابتدا وارد حساب کاربری شوید" };
    if (!mongoose.isValidObjectId(orderId))
      return { success: false, message: "شناسه سفارش نامعتبر است" };

    const order = await Order.findOne({
      _id: orderId,
      userId,
      paymentMethod: "card",
      paymentStatus: "pending",
      status: "pending",
    });
    if (order?.authority) {
      return {
        success: true,
        paymentUrl: `https://sandbox.zarinpal.com/pg/StartPay/${order.authority}`,
        message: "",
      };
    }
    if (!order)
      return { success: false, message: "این سفارش قابل پرداخت مجدد نیست" };
    if (
      !order.paymentExpiresAt ||
      order.paymentExpiresAt.getTime() <= Date.now()
    ) {
      await Order.deleteOne({
        _id: order._id,
        userId,
        paymentStatus: "pending",
      });
      return {
        success: false,
        message: "مهلت پرداخت این سفارش به پایان رسیده است",
      };
    }

    const { requestPayment } = await import("@/utils/zarinpal");
    const paymentResult = await requestPayment(
      order.totalPrice,
      `پرداخت مجدد سفارش ${order.orderNumber}`,
      order._id.toString(),
    );
    if (!paymentResult.success)
      return { success: false, message: "خطا در اتصال به درگاه پرداخت" };

    const retryAuthorityUpdate = await Order.updateOne(
      { _id: order._id, userId, paymentStatus: "pending", status: "pending" },
      { $set: { authority: paymentResult.authority } },
    );
    if (retryAuthorityUpdate.matchedCount !== 1)
      return { success: false, message: "وضعیت سفارش تغییر کرده است" };
    return { success: true, paymentUrl: paymentResult.paymentUrl, message: "" };
  } catch (error) {
    console.error("retryOrderPayment error:", error);
    return { success: false, message: "خطا در پرداخت مجدد سفارش" };
  }
}

interface StockUpdateItem {
  productId: Types.ObjectId;
  quantity: number;
}

export async function applyStockAndCoupon(
  productsInCart: StockUpdateItem[],
  orderId: Types.ObjectId,
  appliedCoupon: string | null,
  session?: ClientSession,
) {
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

  if (appliedCoupon) {
    const updated = await Coupon.findOneAndUpdate(
      {
        code: appliedCoupon.trim().toUpperCase(),
        isActive: true,
        $or: [{ maxUse: null }, { $expr: { $lt: ["$used", "$maxUse"] } }],
      },
      { $inc: { used: 1 } },
      { new: true, session },
    );
    if (!updated) throw new Error("کد تخفیف دیگر قابل استفاده نیست");
  }
}

interface CancelOrderResult {
  success: boolean;
  message: string;
}

export async function cancelOrder(
  orderId: string,
  cancelReason: string,
  description: string,
): Promise<CancelOrderResult> {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const isAdmin = session?.user?.role === "ADMIN";
    const userId = session?.user?.id;

    const cancelledBy: "ADMIN" | "USER" | null = isAdmin
      ? "ADMIN"
      : session?.user?.role === "USER"
        ? "USER"
        : null;

    if (!userId) {
      return { success: false, message: "ابتدا وارد شوید" };
    }

    if (!mongoose.isValidObjectId(orderId)) {
      return { success: false, message: "شناسه سفارش نامعتبر است" };
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return { success: false, message: "سفارش یافت نشد" };
    }

    if (!isAdmin && order.userId.toString() !== userId) {
      return { success: false, message: "دسترسی رد شد" };
    }

    const cancellableStatuses = isAdmin
      ? ["pending", "confirmed", "processing"]
      : ["pending"];

    if (!cancellableStatuses.includes(order.status)) {
      return {
        success: false,
        message:
          "وضعیت سفارش شما تغییر کرده است صفحه را دوباره بارگزاری کنید. فقط سفارشات در انتظار یا تایید شده قابل لغو هستند",
      };
    }

    if (order.paymentStatus !== "pending" && order.paymentStatus !== "paid") {
      return {
        success: false,
        message: "وضعیت پرداخت این سفارش اجازه لغو آن را نمی‌دهد",
      };
    }

    if (!cancelReason || (cancelReason === "other" && !description))
      return {
        success: false,
        message: "لطفا یک دلیل برای لغو سفارش مشخص کنید",
      };

    await runTransaction(async (session) => {
      const claimed = await Order.findOneAndUpdate(
        {
          _id: order._id,
          status: { $in: cancellableStatuses },
          paymentStatus: order.paymentStatus,
        },
        {
          $set: {
            status: "cancelled",
            paymentStatus:
              order.paymentStatus === "paid" ? "refunded" : order.paymentStatus,
            cancelReason,
            cancelDescription: description,
            whoCancelled: cancelledBy,
          },
          $push: {
            statusHistory: { status: "cancelled", changedAt: new Date() },
          },
        },
        { new: true, session },
      );
      if (!claimed) throw new Error("این سفارش قبلاً لغو شده یا قابل لغو نیست");

      if (order.checkoutKey) {
        await Cart.updateOne(
          { userId: order.userId, checkoutLockToken: order.checkoutKey },
          { $set: { checkoutLockToken: null, checkoutLockExpiresAt: null } },
          { session },
        );
      }

      if (order.paymentStatus === "paid") {
        for (const product of order.products) {
          await Product.updateOne(
            { _id: product.productId },
            {
              $inc: { stock: product.quantity, totalSold: -product.quantity },
              $pull: { salesHistory: { orderId: order._id } },
            },
            { session },
          );
        }
        await increaseWalletBalance(
          order.userId.toString(),
          order.totalPrice,
          "refund",
          `بازگشت وجه سفارش لغو شده ${order.orderNumber}`,
          { orderId: order._id },
          { session },
        );
        if (order.couponCode) {
          await Coupon.updateOne(
            { code: order.couponCode, used: { $gt: 0 } },
            { $inc: { used: -1 } },
            { session },
          );
        }
      }
    });

    revalidatePath("/dashboard/orders");
    revalidatePath("/panel/orders");
    revalidatePath("/dashboard/wallet");

    return { success: true, message: "سفارش با موفقیت لغو شد" };
  } catch (error) {
    console.error("cancelOrder error:", error);
    if (isAuthError(error))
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

export interface TrackOrderSuccess {
  success: true;
  order: ReturnType<typeof serialize>;
}
interface TrackOrderError {
  success: false;
  message: string;
}
export type TrackOrderResult = TrackOrderSuccess | TrackOrderError;

export async function trackOrder(
  _previousState: TrackOrderResult | null,
  formData: FormData,
): Promise<TrackOrderResult> {
  try {
    await connectDB();

    const orderNumber = formData.get("orderNumber")?.toString().trim();

    if (!orderNumber) {
      return { success: false, message: "لطفا شماره سفارش را وارد کنید" };
    }

    const order = await Order.findOne({ orderNumber })
      .select(
        "orderNumber status statusHistory createdAt products totalPrice subtotal shippingCost discountAmount paymentStatus paymentMethod",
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
