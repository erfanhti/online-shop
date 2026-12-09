import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { verifyPayment } from "@/utils/zarinpal";
import { completeWalletChargeTransaction } from "@/services/walletService";
import WalletTransaction from "@/models/WalletTransaction";
import connectDB from "@/utils/connectDB";
import { runTransaction } from "@/utils/dbTransaction";

const redirect = (status: string) =>
  NextResponse.redirect(
    `${process.env.BASE_URL}/dashboard/wallet?status=${status}`,
  );

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const transactionId = searchParams.get("orderId");
  if (!transactionId || !mongoose.isValidObjectId(transactionId) || !authority)
    return redirect("failed");

  try {
    await connectDB();
    const transaction = await WalletTransaction.findOne({
      _id: transactionId,
      type: "charge",
      status: "pending",
    });
    if (!transaction) return redirect("already");
    if (transaction.expiresAt && transaction.expiresAt <= new Date()) {
      await WalletTransaction.updateOne(
        { _id: transactionId, status: "pending" },
        { $set: { status: "failed" } },
      );
      return redirect("failed");
    }
    if (!transaction.authority || transaction.authority !== authority)
      return redirect("failed");
    if (status !== "OK") {
      await WalletTransaction.updateOne(
        { _id: transactionId, status: "pending" },
        { $set: { status: "failed" } },
      );
      return redirect("failed");
    }

    const result = await verifyPayment(authority, transaction.amount);
    if (!result.success) {
      await WalletTransaction.updateOne(
        { _id: transactionId, status: "pending" },
        { $set: { status: "failed" } },
      );
      return redirect("failed");
    }

    await runTransaction(async (session) => {
      const completed = await completeWalletChargeTransaction(
        transactionId,
        transaction.userId.toString(),
        transaction.amount,
        authority,
        result.refId,
        { session },
      );
      if (!completed) throw new Error("Wallet charge could not be finalized");
    });
    return redirect("success");
  } catch (error) {
    console.error("Wallet payment verify error:", error);
    return redirect("failed");
  }
}
