//@ts-nocheck
import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find();

    return NextResponse.json({ categories, status: 200 });
  } catch (error) {
    return NextResponse.json({
      error: "خطا در دریافت لیست دسته بندی ها",
      status: 500,
    });
  }
}
