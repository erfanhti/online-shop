import mongoose, { Schema, model, models } from "mongoose";

export interface IWalletTransaction {
  _id: string;
  userId: mongoose.Types.ObjectId;
  type: "charge" | "payment" | "refund" | "admin_add" | "admin_deduct";
  amount: number;
  balanceAfter: number | null;
  status: "pending" | "completed" | "failed";
  description: string;
  orderId: mongoose.Types.ObjectId | null;
  authority: string | null;
  refId: string | null;
  adminId: mongoose.Types.ObjectId | null;
  expiresAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const walletTransactionSchema = new Schema<IWalletTransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: [true, "شناسه کاربر برای ثبت تراکنش الزامی است"],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ["charge", "payment", "refund", "admin_add", "admin_deduct"],
        message: "نوع تراکنش وارد شده معتبر نیست",
      },
      required: [true, "وارد کردن نوع تراکنش الزامی است"],
    },
    amount: {
      type: Number,
      required: [true, "وارد کردن مبلغ تراکنش الزامی است"],
    },
    balanceAfter: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "completed", "failed"],
        message: "وضعیت تراکنش وارد شده معتبر نیست",
      },
      default: "completed",
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    authority: {
      type: String,
      default: null,
      trim: true,
    },
    refId: {
      type: String,
      default: null,
      trim: true,
    },
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  { timestamps: true },
);

walletTransactionSchema.index(
  { authority: 1 },
  { unique: true, partialFilterExpression: { authority: { $type: "string" } } },
);
walletTransactionSchema.index(
  { refId: 1 },
  { unique: true, partialFilterExpression: { refId: { $type: "string" } } },
);

const WalletTransaction =
  models.WalletTransaction ||
  model<IWalletTransaction>("WalletTransaction", walletTransactionSchema);

export default WalletTransaction;
