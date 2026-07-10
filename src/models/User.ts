// @ts-nocheck
import { Schema, model, models } from "mongoose";

const addressSchema = new Schema(
  {
    title: { type: String, required: true, trim: true }, // خانه، محل کار و...
    province: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    fullAddress: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "USER" },
  addresses: { type: [addressSchema], default: [] },

  resetPasswordToken: { type: String, default: null, select: false },
  resetPasswordExpires: { type: Date, default: null, select: false },

  createdAt: { type: Date, default: () => Date.now(), immutable: true },
  updatedAt: { type: Date, default: () => Date.now() },
});

const User_Shop = models.User_Shop || model("User_Shop", userSchema);

export default User_Shop;
