//@ts-nocheck

import { model, models, Schema } from "mongoose";

const couponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    percent: { type: Number, required: true, min: 1, max: 100 },
    maxUse: { type: Number, default: null },
    used: { type: Number, default: 0 },
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Coupon = models.Coupon || model("Coupon", couponSchema);
export default Coupon;
