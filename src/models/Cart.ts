import mongoose, { Schema, model, models } from "mongoose";

interface ICartItem<TProduct = mongoose.Types.ObjectId> {
  productId: TProduct;
  quantity: number;
}

interface ICart<TProduct = mongoose.Types.ObjectId> {
  _id: string;
  userId: mongoose.Types.ObjectId;
  items: ICartItem<TProduct>[];
  checkoutLockToken?: string | null;
  checkoutLockExpiresAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const cartSchema = new Schema<ICart>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User_Shop",
      required: true,
      unique: true,
      index: true,
    },
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, "تعداد نمیتواند از 1 کمتر باشد"],
          default: 1,
        },
      },
    ],
    checkoutLockToken: { type: String, default: null },
    checkoutLockExpiresAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

const Cart = models.Cart || model<ICart>("Cart", cartSchema);
export default Cart;

export type { ICart, ICartItem };
