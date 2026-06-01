//@ts-nocheck
import { models, model, Schema } from "mongoose";

const reviewSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "وارد کردن امتیاز الزامی است"],
      min: [1, "کمترین امتیاز ممکن 1 است"],
      max: [5, "بیشترین امتیاز ممکن 5 است"],
    },
    comment: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

reviewSchema.index({ product: 1, user: 1 }, { unique: true });

const Review = models.Review || model("Review", reviewSchema);

export default Review;
