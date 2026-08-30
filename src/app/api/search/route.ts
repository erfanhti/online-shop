import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("search") || "";

    if (!query) return NextResponse.json({ products: [] }, { status: 404 });

    const products = await Product.find({
      name: { $regex: query, $options: "i" },
      isActive: true,
    }).select(["name", "finalPrice", "price", "images", "discount", "stock"]);

    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "خطا در جستجو" }, { status: 500 });
  }
}
