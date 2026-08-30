import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { cacheLife } from "next/cache";
import { connection, NextResponse } from "next/server";

export async function GET() {
  await connection();

  try {
    const categories = await getCategories();

    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "خطا در دریافت لیست دسته بندی ها",
      },
      { status: 500 },
    );
  }
}

async function getCategories() {
  "use cache";
  cacheLife("days");

  await connectDB();

  const categories = await Category.find();

  return JSON.parse(JSON.stringify(categories));
}
