import mongoose, { models, model, Schema } from "mongoose";

interface IWishlist {
  _id: string;
  userId: mongoose.Types.ObjectId;
  products: mongoose.Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

const wishlistSchema = new Schema<IWishlist>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: [true, "شناسه کاربر الزامی است"],
      unique: true,
    },
    products: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  },
  { timestamps: true },
);

const Wishlist =
  models.Wishlist || model<IWishlist>("Wishlist", wishlistSchema);

export default Wishlist;
