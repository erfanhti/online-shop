import mongoose, { model, models, Schema } from "mongoose";

export interface IReviewStatsJob {
  productId: mongoose.Types.ObjectId;
  attempts: number;
  lastError?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const reviewStatsJobSchema = new Schema<IReviewStatsJob>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
    },
    attempts: { type: Number, default: 0, min: 0 },
    lastError: { type: String, maxlength: 1000 },
  },
  { timestamps: true },
);

const ReviewStatsJob =
  models.ReviewStatsJob ||
  model<IReviewStatsJob>("ReviewStatsJob", reviewStatsJobSchema);

export default ReviewStatsJob;
