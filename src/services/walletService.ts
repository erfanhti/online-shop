import "server-only";

import WalletTransaction, {
  type IWalletTransaction,
} from "@/models/WalletTransaction";
import Wallet from "@/models/Wallet";
import type { ClientSession } from "mongoose";

type TransactionExtra = Partial<
  Pick<IWalletTransaction, "orderId" | "authority" | "refId" | "adminId">
>;

export interface WalletMutationOptions {
  session?: ClientSession;
}

function assertPositiveAmount(amount: number): void {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid wallet amount");
  }
}

export async function increaseWalletBalance(
  userId: string,
  amount: number,
  type: IWalletTransaction["type"],
  description: string,
  extra: TransactionExtra = {},
  options: WalletMutationOptions = {},
): Promise<number> {
  assertPositiveAmount(amount);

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

export async function decreaseWalletBalance(
  userId: string,
  amount: number,
  type: IWalletTransaction["type"],
  description: string,
  extra: TransactionExtra = {},
  options: WalletMutationOptions = {},
): Promise<number> {
  assertPositiveAmount(amount);

  const wallet = await Wallet.findOneAndUpdate(
    { userId, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { new: true, session: options.session },
  );

  if (!wallet) {
    const exists = await Wallet.findOne({ userId }).session(
      options.session ?? null,
    );
    if (!exists) {
      await Wallet.create([{ userId, balance: 0 }], {
        session: options.session,
      });
    }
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

export async function completeWalletChargeTransaction(
  transactionId: string,
  userId: string,
  amount: number,
  authority: string,
  refId: string,
  options: WalletMutationOptions = {},
): Promise<boolean> {
  assertPositiveAmount(amount);

  const completed = await WalletTransaction.findOneAndUpdate(
    {
      _id: transactionId,
      userId,
      type: "charge",
      status: "pending",
      amount,
      authority,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
    },
    { $set: { status: "completed", refId } },
    { new: true, session: options.session },
  );
  if (!completed) return false;

  const wallet = await Wallet.findOneAndUpdate(
    { userId },
    { $inc: { balance: completed.amount } },
    { new: true, upsert: true, session: options.session },
  );
  await WalletTransaction.updateOne(
    { _id: transactionId, status: "completed" },
    { $set: { balanceAfter: wallet.balance } },
    { session: options.session },
  );

  return true;
}
