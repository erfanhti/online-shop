//@ts-nocheck
import { NextResponse } from "next/server";
import { verifyPayment } from "@/utils/zarinpal";
import { increaseWalletBalance } from "@/actions/walletActions";
import WalletTransaction from "@/models/WalletTransaction";
import connectDB from "@/utils/connectDB";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const transactionId = searchParams.get("orderId"); // شناسه تراکنش کیف پول

  await connectDB();

  if (status !== "OK") {
    if (transactionId) {
      await WalletTransaction.findOneAndUpdate(
        { _id: transactionId, status: "pending" },
        { status: "failed" },
      );
    }
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/wallet?status=failed`,
    );
  }

  try {
    const transaction = await WalletTransaction.findById(transactionId);

    if (!transaction || transaction.status !== "pending") {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/wallet?status=already`,
      );
    }

    const result = await verifyPayment(authority!, transaction.amount);

    if (!result.success) {
      await WalletTransaction.findByIdAndUpdate(transaction._id, {
        status: "failed",
      });
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/wallet?status=failed`,
      );
    }

    // حذف رکورد pending و ثبت تراکنش نهایی + افزایش موجودی
    await WalletTransaction.findByIdAndDelete(transaction._id);

    await increaseWalletBalance(
      transaction.userId,
      transaction.amount,
      "charge",
      "شارژ کیف پول از طریق درگاه پرداخت",
      { authority, refId: result.refId },
    );

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/wallet?status=success`,
    );
  } catch (error) {
    console.error("Wallet payment verify error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/wallet?status=failed`,
    );
  }
}
