import Product from "@/models/Product";
import connectDB from "@/utils/connectDB";
import { escapeRegex } from "@/utils/sanitizeRegex";
import { isDiscountActive } from "@/utils/productPricing";
import { NextResponse } from "next/server";

const MAX_QUERY_LENGTH = 100;
const MAX_RESULTS = 10;

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("search") || "").trim();

    if (!query) return NextResponse.json({ products: [] }, { status: 200 });
    if (query.length > MAX_QUERY_LENGTH) {
      return NextResponse.json({ products: [] }, { status: 400 });
    }

    const products = await Product.find({
      name: { $regex: escapeRegex(query), $options: "i" },
      isActive: true,
    })
      .select(["name", "price", "images", "discount", "discountEndsAt", "stock"])
      .limit(MAX_RESULTS)
      .lean();

    const pricedProducts = products.map((product) => {
      const active = isDiscountActive(product);
      return {
        ...product,
        discount: active ? product.discount : 0,
        finalPrice: active
          ? product.price - (product.price * product.discount) / 100
          : product.price,
      };
    });

    return NextResponse.json({ products: pricedProducts }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "خطا در جستجو" }, { status: 500 });
  }
}
