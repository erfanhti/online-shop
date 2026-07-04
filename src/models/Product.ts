//@ts-nocheck
import mongoose, { Schema, model, models } from "mongoose";

const productSchema = new Schema(
  {
    name: {
      type: String,
      unique: true,
      required: [true, "وارد کردن نام الزامی است"],
    },
    description: {
      type: String,
      required: [true, "وارد کردن توضیحات الزامی است"],
    },
    price: { type: Number, required: [true, "وارد کردن قیمت الزامی است"] },
    discount: { type: Number, default: 0 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "انتخاب دسته بندی الزامی است"],
    },
    brand: { type: String, required: [true, "انتخاب برند الزامی است"] },
    specs: { type: [{ key: { type: String }, value: { type: String } }] },
    images: { type: [{ url: { type: String } }] },

    stock: {
      type: Number,
      required: [true, "وارد کردن تعداد الزامی است"],
      default: 0,
    },

    sku: { type: Number, unique: true }, //کد محصول

    numReviews: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },

    isActive: { type: Boolean, required: [true, "انتخاب وضعیت الزامی است"] },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
    },
    totalSold: { type: Number, default: 0 },
    salesHistory: [
      {
        orderId: { type: Schema.Types.ObjectId, ref: "Order" },
        quantity: Number,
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

productSchema.virtual("finalPrice").get(function () {
  if (this.discount > 0) {
    return this.price - (this.price * this.discount) / 100;
  }
  return this.price;
});

productSchema.virtual("savedAmount").get(function () {
  return (this.price * this.discount) / 100;
});

const Product = models.Product || model("Product", productSchema);

export default Product;
