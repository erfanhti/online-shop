//@ts-nocheck
import { model, models, Schema } from "mongoose";

const shippingMethodSchema = new Schema({
  value: { type: String, required: true, unique: true },
  label: { type: String, required: true },
  price: { type: Number, min: 0, default: 0 },
  time: { type: String, required: true },
});

const ShippingMethod =
  models.ShippingMethod || model("ShippingMethod", shippingMethodSchema);

export default ShippingMethod;
