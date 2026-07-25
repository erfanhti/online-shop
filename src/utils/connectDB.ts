import mongoose from "mongoose";
import Category from "@/models/Category";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import { string } from "zod";

async function connectDB() {
  if (!mongoose.models.Category) {
    mongoose.model("Category", Category.schema);
  }
  if (!mongoose.models.Cart) {
    mongoose.model("Cart", Cart.schema);
  }
  if (!mongoose.models.Product) {
    mongoose.model("Product", Product.schema);
  }

  if (mongoose.connections[0].readyState) return;

  mongoose.set("strictQuery", false);
  await mongoose.connect(process.env.MONGO_LOCAL as string);
  console.log("connected to DB");
}

export default connectDB;
