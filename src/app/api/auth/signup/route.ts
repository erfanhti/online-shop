//@ts-nocheck

import { NextResponse } from "next/server";
import { hashPassword } from "@/utils/authPassword";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";

export async function POST(req: Request) {
  try {
    await connectDB();
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({
        success: false,
        error: "لطفا اطلاعات معتبر وارد کنید",
        status: 422,
      });
    }
    const existUser = await User_Shop.findOne({ email });
    if (existUser) {
      return NextResponse.json({
        success: false,
        error: "کاربری با این ایمیل قبلا ثبت نام کرده است",
        status: 400,
      });
    }

    const hashedPassword = await hashPassword(password);

    await User_Shop.create({
      name,
      email,
      password: hashedPassword,
    });
    return NextResponse.json({
      success: true,
      message: "ثبت نام با موفقیت انجام شد",
      status: 201,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: "خطایی در سرور پیش آمده است",
      status: 500,
    });
  }
}
