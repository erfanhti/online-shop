import mongoose, { model, models, Schema } from "mongoose";

interface IReviewStatsCursor {
  key: string;
  lastProductId: mongoose.Types.ObjectId | null;
}

const reviewStatsCursorSchema = new Schema<IReviewStatsCursor>(
  {
    key: { type: String, required: true, unique: true },
    lastProductId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
  },
  { timestamps: true },
);

const ReviewStatsCursor =
  models.ReviewStatsCursor ||
  model<IReviewStatsCursor>("ReviewStatsCursor", reviewStatsCursorSchema);

export default ReviewStatsCursor;
