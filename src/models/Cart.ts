//@ts-nocheck
import { Schema, model, models } from "mongoose";

const cartSchema = new Schema(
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
  },
  { timestamps: true },
);

const Cart = models.Cart || model("Cart", cartSchema);

export default Cart;
