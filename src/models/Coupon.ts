import { model, models, Schema } from "mongoose";

export type CouponType = "percentage" | "free_shipping";

export interface ICoupon {
  _id: string;
  code: string;
  type: CouponType;
  percent: number;
  maxUse: number | null;
  used: number;
  expiresAt: Date | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["percentage", "free_shipping"],
      default: "percentage",
      required: true,
    },
    percent: { type: Number, required: true, min: 1, max: 100 },
    maxUse: { type: Number, default: null, min: 1 },
    used: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Coupon = models.Coupon || model<ICoupon>("Coupon", couponSchema);
export default Coupon;
