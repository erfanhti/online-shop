import { NextResponse } from "next/server";
import { hashPassword } from "@/utils/authPassword";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { signupSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body: unknown = await req.json();

    const validateFields = signupSchema.safeParse(body);

    if (!validateFields.success) {
      return NextResponse.json(
        {
          success: false,
          error: "لطفا اطلاعات معتبر وارد کنید",
        },
        { status: 422 },
      );
    }

    const { name, email, password } = validateFields.data;

    const existUser = await User_Shop.findOne({ email }).lean();
    if (existUser) {
      return NextResponse.json(
        {
          success: false,
          error: "کاربری با این ایمیل قبلا ثبت نام کرده است",
        },
        { status: 400 },
      );
    }

    const hashedPassword = await hashPassword(password);

    await User_Shop.create({
      name,
      email,
      password: hashedPassword,
    });
    return NextResponse.json(
      {
        success: true,
        message: "ثبت نام با موفقیت انجام شد",
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "خطایی در سرور پیش آمده است",
      },
      { status: 500 },
    );
  }
}
