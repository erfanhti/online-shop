import mongoose, { Schema, model, models } from "mongoose";
import { getProductPricing } from "@/utils/productPricing";

interface ISpec {
  id: string;
  key: string;
  value: string;
}

interface IProductImage {
  url: string;
  id: string;
}

interface ISalesHistory {
  orderId: mongoose.Types.ObjectId;
  quantity: number;
  soldAt: Date;
}

interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  discount: number;
  discountEndsAt?: Date | null;
  discountDurationHours?: number | null;
  category: mongoose.Types.ObjectId;
  brand: string;
  specs: ISpec[];
  images: IProductImage[];
  stock: number;
  sku: number;
  numReviews: number;
  rating: number;
  isActive: boolean;
  userId: mongoose.Types.ObjectId;
  totalSold: number;
  salesHistory: ISalesHistory[];
  finalPrice?: number;
  savedAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      unique: true,
      required: [true, "وارد کردن نام الزامی است"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "وارد کردن توضیحات الزامی است"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "وارد کردن قیمت الزامی است"],
      min: [0, "قیمت نمی‌تواند منفی باشد"],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, "تخفیف نمی‌تواند کمتر از 0 باشد"],
      max: [100, "تخفیف نمی‌تواند بیشتر از 100 باشد"],
    },
    discountEndsAt: { type: Date, default: null },
    discountDurationHours: { type: Number, default: null, enum: [12, 24, 48, 168, null] },
    category: {
      type: Schema.Types.ObjectId, // اصلاح از mongoose.Schema.Types به Schema.Types برای یکدستی
      ref: "Category",
      required: [true, "انتخاب دسته‌بندی الزامی است"],
    },
    brand: {
      type: String,
      required: [true, "انتخاب برند الزامی است"],
      trim: true,
    },

    specs: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    images: [
      {
        url: { type: String, required: true },
      },
    ],
    stock: {
      type: Number,
      required: [true, "وارد کردن تعداد الزامی است"],
      default: 0,
      min: [0, "تعداد موجودی نمی‌تواند منفی باشد"],
    },
    sku: {
      type: Number,
      unique: true,
      required: [true, "وارد کردن SKU الزامی است"],
    },
    numReviews: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    isActive: { type: Boolean, required: [true, "انتخاب وضعیت الزامی است"] },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
    },
    totalSold: { type: Number, default: 0 },
    salesHistory: [
      {
        orderId: { type: Schema.Types.ObjectId, ref: "Order" },
        quantity: { type: Number, required: true },
        soldAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

productSchema.virtual("finalPrice").get(function (this: IProduct) {
  return getProductPricing(this).finalPrice;
});

productSchema.virtual("savedAmount").get(function (this: IProduct) {
  return getProductPricing(this).savedAmount;
});

productSchema.index({ category: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ isActive: 1 });

const Product = models.Product || model<IProduct>("Product", productSchema);

export default Product;

export type { IProduct };
