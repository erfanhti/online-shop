import mongoose from "mongoose";

import Category from "@/models/Category";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import User from "@/models/User";
import Order from "@/models/Order";
import Wallet from "@/models/Wallet";
import Coupon from "@/models/Coupon";
import Review from "@/models/Review";
import WalletTransaction from "@/models/WalletTransaction";
import Wishlist from "@/models/Wishlist";
import ShippingMethod from "@/models/ShippingMethod";
import Ticket from "@/models/Ticket";
import TicketMessage from "@/models/TicketMessage";
import Notification from "@/models/Notification";

const models = [
  Category,
  Cart,
  Product,
  User,
  Order,
  Wallet,
  Coupon,
  Review,
  WalletTransaction,
  Wishlist,
  ShippingMethod,
  Ticket,
  TicketMessage,
  Notification,
];

async function connectDB() {
  if (mongoose.connections[0].readyState) return;

  mongoose.set("strictQuery", false);

  for (const model of models) {
    if (!mongoose.models[model.modelName]) {
      mongoose.model(model.modelName, model.schema);
    }
  }

  await mongoose.connect(process.env.MONGO_LOCAL as string);

  console.log("connected to DB");
}

export default connectDB;
