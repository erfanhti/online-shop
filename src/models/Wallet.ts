import mongoose, { Schema, model, models } from "mongoose";

interface IWallet {
  _id: string;
  userId: mongoose.Types.ObjectId;
  balance: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const walletSchema = new Schema<IWallet>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: [true, "شناسه کاربر برای ساخت کیف پول الزامی است"],
      unique: true,
      index: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: [0, "موجودی کیف پول نمی‌تواند منفی باشد"],
    },
  },
  { timestamps: true },
);

const Wallet = models.Wallet || model<IWallet>("Wallet", walletSchema);

export default Wallet;
