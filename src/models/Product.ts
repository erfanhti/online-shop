//@ts-nocheck
import mongoose, { Schema, model, models } from "mongoose";

const productSchema = new Schema(
  {
    // مشخصات اصلی محصول
    name: {
      type: String,
      unique: true,
      required: [true, "وارد کردن نام الزامی است"],
    },
    description: {
      type: String,
      required: [true, "وارد کردن توضیحات الزامی است"],
    },
    //قیمت گذاری و تخفیف
    price: { type: Number, required: [true, "وارد کردن قیمت الزامی است"] },
    discount: { type: Number, default: 0 },
    //دسته بندی و برند
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "انتخاب دسته بندی الزامی است"],
    },
    brand: { type: String, required: [true, "انتخاب برند الزامی است"] },
    //مشخصات جانبی محصول
    specs: { type: [{ key: { type: String }, value: { type: String } }] },
    //تصاویر محصول
    images: { type: [{ url: { type: String } }] },
    //موجودی محصول در انبار
    stock: {
      type: Number,
      required: [true, "وارد کردن تعداد الزامی است"],
      default: 0,
    }, //موجودی در انبار
    sku: { type: Number, unique: true }, //کد محصول
    //بخش امتیاز دهی به محصول
    numReviews: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    // قسمت کمکی برای نمایش یا عدم نمایش محصول
    isActive: { type: Boolean, required: [true, "انتخاب وضعیت الزامی است"] },

    //ای دی محصول متناسب با ادمین منشتر کننده
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
    },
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
