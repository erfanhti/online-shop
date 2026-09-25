"use server";

import WalletTransaction, {
  IWalletTransaction,
} from "@/models/WalletTransaction";
import Wallet from "@/models/Wallet";
import connectDB from "@/utils/connectDB";
import mongoose from "mongoose";
import type { ClientSession } from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import { walletChargeSchema, adminWalletSchema } from "@/lib/validation";
import { isAuthError, isInsufficientBalanceError } from "@/utils/errorHelpers";
import { requireAdmin } from "@/utils/requireAdminFn";
import { z } from "zod";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

// ─────────────────────────────────────────
type WalletChargeFormErrors = z.inferFlattenedErrors<
  typeof walletChargeSchema
>["fieldErrors"];
type AdminWalletFormErrors = z.inferFlattenedErrors<
  typeof adminWalletSchema
>["fieldErrors"];

export interface WalletChargeActionState {
  success: boolean;
  message?: string;
  errors?: WalletChargeFormErrors;
  redirect?: boolean;
  paymentUrl?: string;
  actionId?: string | null;
}

export interface AdminWalletActionState {
  success: boolean;
  message: string;
  errors?: AdminWalletFormErrors;
  actionId?: string | null;
  newBalance?: number;
}

interface WalletTransactionsResult {
  success: boolean;
  message?: string;
  transactions?: ReturnType<typeof serialize>;
  totalPages?: number;
  total?: number;
}

export interface GetUserWalletResult {
  success: boolean;
  message?: string;
  balance?: number;
}

// این نوع دقیقاً فیلدهای اختیاری‌ای هست که ممکنه به یک تراکنش اضافه شوند
type TransactionExtra = Partial<
  Pick<IWalletTransaction, "orderId" | "authority" | "refId" | "adminId">
>;

export interface WalletMutationOptions {
  session?: ClientSession;
}

// ─────────────────────────────────────────

async function getCurrentUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

async function getOrCreateWallet(userId: string) {
  return Wallet.findOneAndUpdate(
    { userId },
    { $setOnInsert: { balance: 0 } },
    { new: true, upsert: true },
  );
}

// ─────────────────────────────────────────
// افزایش موجودی (اتمیک) + ثبت تراکنش
// ─────────────────────────────────────────
export async function increaseWalletBalance(
  userId: string,
  amount: number,
  type: IWalletTransaction["type"],
  description: string,
  extra: TransactionExtra = {},
  options: WalletMutationOptions = {},
): Promise<number> {
  const wallet = await Wallet.findOneAndUpdate(
    { userId },
    { $inc: { balance: amount } },
    { new: true, upsert: true, session: options.session },
  );

  await WalletTransaction.create(
    [
      {
        userId,
        type,
        amount,
        balanceAfter: wallet.balance,
        status: "completed",
        description,
        ...extra,
      },
    ],
    { session: options.session },
  );

  return wallet.balance;
}

// ─────────────────────────────────────────
// کاهش موجودی (اتمیک، با بررسی کفایت موجودی) + ثبت تراکنش
// ─────────────────────────────────────────
export async function decreaseWalletBalance(
  userId: string,
  amount: number,
  type: IWalletTransaction["type"],
  description: string,
  extra: TransactionExtra = {},
  options: WalletMutationOptions = {},
): Promise<number> {
  const wallet = await Wallet.findOneAndUpdate(
    { userId, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { new: true, session: options.session },
  );

  if (!wallet) {
    const exists = await Wallet.findOne({ userId }).session(
      options.session ?? null,
    );
    if (!exists)
      await Wallet.create([{ userId, balance: 0 }], {
        session: options.session,
      });

    throw Object.assign(new Error("موجودی کیف پول کافی نیست"), {
      isInsufficientBalance: true,
    });
  }

  await WalletTransaction.create(
    [
      {
        userId,
        type,
        amount,
        balanceAfter: wallet.balance,
        status: "completed",
        description,
        ...extra,
      },
    ],
    { session: options.session },
  );

  return wallet.balance;
}

/** Finalizes the original pending gateway charge exactly once. */
export async function completeWalletChargeTransaction(
  transactionId: string,
  userId: string,
  amount: number,
  authority: string,
  refId: string,
  options: WalletMutationOptions = {},
): Promise<boolean> {
  const completed = await WalletTransaction.findOneAndUpdate(
    { _id: transactionId, userId, type: "charge", status: "pending" },
    {
      $set: {
        status: "completed",
        authority,
        refId,
      },
    },
    { new: true, session: options.session },
  );

  // If another callback won the claim, the caller must not credit again.
  if (!completed) {
    return false;
  }

  const wallet = await Wallet.findOneAndUpdate(
    { userId },
    { $inc: { balance: amount } },
    { new: true, upsert: true, session: options.session },
  );
  await WalletTransaction.updateOne(
    { _id: transactionId, status: "completed" },
    { $set: { balanceAfter: wallet.balance } },
    { session: options.session },
  );

  return true;
}

// ─────────────────────────────────────────
// کاربر: تاریخچه تراکنش‌های کیف پول
// ─────────────────────────────────────────
export async function getMyWalletTransactions({
  page = 1,
  limit = 10,
}: { page?: number; limit?: number } = {}): Promise<WalletTransactionsResult> {
  try {
    await connectDB();
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "ابتدا وارد شوید" };

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      WalletTransaction.find({ userId, status: "completed" })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      WalletTransaction.countDocuments({ userId, status: "completed" }),
    ]);

    return {
      success: true,
      transactions: serialize(transactions),
      totalPages: Math.ceil(total / limit),
      total,
    };
  } catch (error) {
    console.error("getMyWalletTransactions error:", error);
    return { success: false, message: "خطا در دریافت تاریخچه تراکنش‌ها" };
  }
}

// ─────────────────────────────────────────
// کاربر: درخواست شارژ کیف پول از طریق زرین‌پال
// ─────────────────────────────────────────
async function requestWalletChargeInternal(
  _previousState: WalletChargeActionState,
  formData: FormData,
): Promise<WalletChargeActionState> {
  try {
    await connectDB();
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "ابتدا وارد شوید" };

    const validateFields = walletChargeSchema.safeParse({
      amount: formData.get("amount"),
    });

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const { amount } = validateFields.data;

    await getOrCreateWallet(userId);

    const transaction = await WalletTransaction.create({
      userId,
      type: "charge",
      amount,
      status: "pending",
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      description: "شارژ کیف پول از طریق درگاه پرداخت",
    });

    const { requestPayment } = await import("@/utils/zarinpal");

    const paymentResult = await requestPayment(
      amount,
      "شارژ کیف پول",
      transaction._id.toString(),
      "/api/wallet/verify",
    );

    if (!paymentResult.success) {
      await WalletTransaction.findByIdAndUpdate(transaction._id, {
        status: "failed",
      });
      return { success: false, message: "خطا در اتصال به درگاه پرداخت" };
    }

    await WalletTransaction.updateOne(
      { _id: transaction._id, status: "pending" },
      { $set: { authority: paymentResult.authority } },
    );

    return {
      success: true,
      redirect: true,
      paymentUrl: paymentResult.paymentUrl,
    };
  } catch (error) {
    console.error("requestWalletCharge error:", error);
    return {
      success: false,
      message: "خطا در فرآیند شارژ کیف پول. لطفاً دوباره تلاش کنید",
    };
  }
}

// ─────────────────────────────────────────
// ادمین: مشاهده موجودی کیف پول یک کاربر
// ─────────────────────────────────────────
export async function getUserWallet(
  userId: string,
): Promise<GetUserWalletResult> {
  try {
    await connectDB();
    await requireAdmin();

    const wallet = await getOrCreateWallet(userId);
    return { success: true, balance: wallet.balance };
  } catch (error) {
    console.error("getUserWallet error:", error);
    if (isAuthError(error))
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    return { success: false, message: "خطا در دریافت اطلاعات کیف پول کاربر" };
  }
}

// ─────────────────────────────────────────
// ادمین: افزایش/کاهش دستی موجودی کیف پول کاربر
// ─────────────────────────────────────────
async function adminAdjustWalletInternal(
  _previousState: AdminWalletActionState,
  formData: FormData,
): Promise<AdminWalletActionState> {
  try {
    await connectDB();
    await requireAdmin();

    const session = await getServerSession(authOptions);
    const adminId = session?.user?.id;

    const validateFields = adminWalletSchema.safeParse({
      userId: formData.get("userId") as string,
      action: formData.get("action") as string,
      amount: formData.get("amount") as string,
      description: formData.get("description") || null,
    });

    if (!validateFields.success) {
      return {
        success: false,
        errors: validateFields.error.flatten().fieldErrors,
        message: "لطفا خطاهای مشخص شده را اصلاح کنید",
      };
    }

    const { userId, action, amount, description } = validateFields.data;

    if (action === "add") {
      const newBalance = await increaseWalletBalance(
        userId,
        amount,
        "admin_add",
        description || "افزایش موجودی توسط ادمین",
        { adminId: adminId ? new mongoose.Types.ObjectId(adminId) : undefined },
      );
      revalidatePath("/panel/users");
      return {
        success: true,
        message: "موجودی کیف پول با موفقیت افزایش یافت",
        newBalance,
      };
    }

    try {
      const newBalance = await decreaseWalletBalance(
        userId,
        amount,
        "admin_deduct",
        description || "کاهش موجودی توسط ادمین",
        { adminId: adminId ? new mongoose.Types.ObjectId(adminId) : undefined },
      );
      revalidatePath("/panel/users");
      return {
        success: true,
        message: "موجودی کیف پول با موفقیت کاهش یافت",
        newBalance,
      };
    } catch (error) {
      if (isInsufficientBalanceError(error)) {
        return { success: false, message: "موجودی کیف پول کاربر کافی نیست" };
      }
      throw new Error("خطا در کاهش موجودی کیف پول");
    }
  } catch (error) {
    console.error("adminAdjustWallet error:", error);
    if (isAuthError(error))
      return {
        success: false,
        message: "شما دسترسی لازم برای این عملیات را ندارید",
      };
    return {
      success: false,
      message: "خطایی در فرآیند تغییر موجودی کیف پول رخ داد",
    };
  }
}

export async function requestWalletCharge(
  previousState: WalletChargeActionState,
  formData: FormData,
): Promise<WalletChargeActionState> {
  const result = await requestWalletChargeInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}

export async function adminAdjustWallet(
  previousState: AdminWalletActionState,
  formData: FormData,
): Promise<AdminWalletActionState> {
  const result = await adminAdjustWalletInternal(previousState, formData);
  return { ...result, actionId: crypto.randomUUID() };
}
