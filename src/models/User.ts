import { Schema, model, models } from "mongoose";

export interface IAddress {
  _id: string;
  title: string;
  province: string;
  city: string;
  fullAddress: string;
  postalCode: string;
  phoneNumber: string;
  isDefault: boolean;
}

interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: "USER" | "ADMIN";
  addresses: IAddress[];
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    title: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    fullAddress: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const userSchema = new Schema<IUser>({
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

const User_Shop = models.User_Shop || model<IUser>("User_Shop", userSchema);

export default User_Shop;
export type { IUser };
