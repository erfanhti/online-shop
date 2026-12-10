import { NextResponse } from "next/server";
import { hashPassword } from "@/utils/authPassword";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { signupSchema } from "@/lib/validation";
import { checkRateLimit } from "@/utils/rateLimit";
import { isMongoDuplicateError } from "@/utils/errorHelpers";

const MAX_SIGNUP_BODY_BYTES = 16_384;

async function readBoundedJson(req: Request): Promise<unknown> {
  if (!req.body) throw new Error("Missing request body");

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_SIGNUP_BODY_BYTES) {
        await reader.cancel();
        throw new Error("Request body is too large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(body)) as unknown;
}

function getClientIp(req: Request): string | null {
  const trustedIp = req.headers.get("x-real-ip")?.trim();
  if (trustedIp) return trustedIp;
  if (process.env.NODE_ENV !== "production") {
    return req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  }
  return null;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    if (!ip) {
      return NextResponse.json(
        { success: false, error: "امکان بررسی امنیتی درخواست وجود ندارد" },
        { status: 503 },
      );
    }

    const rate = await checkRateLimit({
      scope: "signup-ip",
      identifier: ip,
      limit: 5,
      windowSeconds: 15 * 60,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const contentLengthHeader = req.headers.get("content-length");
    const contentLength = contentLengthHeader ? Number(contentLengthHeader) : null;
    if (contentLength !== null && (!Number.isSafeInteger(contentLength) || contentLength < 0)) {
      return NextResponse.json(
        { success: false, error: "اطلاعات ارسالی معتبر نیست" },
        { status: 400 },
      );
    }
    if (contentLength !== null && contentLength > MAX_SIGNUP_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "حجم اطلاعات ارسالی بیش از حد مجاز است" },
        { status: 413 },
      );
    }

    let body: unknown;
    try {
      body = await readBoundedJson(req);
    } catch (error) {
      if (error instanceof Error && error.message === "Request body is too large") {
        return NextResponse.json(
          { success: false, error: "حجم اطلاعات ارسالی بیش از حد مجاز است" },
          { status: 413 },
        );
      }
      return NextResponse.json(
        { success: false, error: "اطلاعات ارسالی معتبر نیست" },
        { status: 400 },
      );
    }

    await connectDB();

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
    if (isMongoDuplicateError(error)) {
      return NextResponse.json(
        {
          success: false,
          error: "کاربری با این ایمیل قبلاً ثبت نام کرده است",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "خطایی در سرور پیش آمده است",
      },
      { status: 500 },
    );
  }
}
