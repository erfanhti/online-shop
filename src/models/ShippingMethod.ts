import { model, models, Schema } from "mongoose";

export interface IShippingMethod {
  _id: string;
  value: string;
  label: string;
  price: number;
  time: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const shippingMethodSchema = new Schema<IShippingMethod>(
  {
    value: {
      type: String,
      required: [true, "وارد کردن مقدار انگلیسی (Value) الزامی است"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    label: {
      type: String,
      required: [true, "وارد کردن عنوان فارسی (Label) الزامی است"],
      trim: true,
    },
    price: {
      type: Number,
      min: [0, "هزینه ارسال نمی‌تواند عدد منفی باشد"],
      default: 0,
    },
    time: {
      type: String,
      required: [true, "وارد کردن مدت زمان تقریبی ارسال الزامی است"],
      trim: true,
    },
  },
  { timestamps: true },
);

const ShippingMethod =
  models.ShippingMethod ||
  model<IShippingMethod>("ShippingMethod", shippingMethodSchema);

export default ShippingMethod;
