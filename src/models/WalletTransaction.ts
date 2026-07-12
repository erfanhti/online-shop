//@ts-nocheck
import { Schema, model, models } from "mongoose";

const walletTransactionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["charge", "payment", "refund", "admin_add", "admin_deduct"],
      required: true,
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, default: null },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "completed",
    },
    description: { type: String, default: "" },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", default: null },
    authority: { type: String, default: null },
    refId: { type: String, default: null },
    adminId: { type: Schema.Types.ObjectId, ref: "User_Shop", default: null },
  },
  { timestamps: true },
);

const WalletTransaction =
  models.WalletTransaction ||
  model("WalletTransaction", walletTransactionSchema);

export default WalletTransaction;
