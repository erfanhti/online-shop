//@ts-nocheck
import { Schema, model, models } from "mongoose";

const walletSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
      unique: true,
      index: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

const Wallet = models.Wallet || model("Wallet", walletSchema);

export default Wallet;
