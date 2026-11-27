import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import mongoose from "mongoose";
import { hash } from "bcryptjs";

const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD;
const name = process.env.SEED_ADMIN_NAME?.trim() || "مدیر آزمایشی";
const mongoUri = process.env.MONGO_URL || process.env.MONGO_LOCAL;

if (!email || !password || !mongoUri) {
  console.error(
    "متغیرهای MONGO_LOCAL (یا MONGO_URL)، SEED_ADMIN_EMAIL و SEED_ADMIN_PASSWORD را تنظیم کنید.",
  );
  process.exit(1);
}

if (password.length < 12) {
  console.error("رمز مدیر باید دست‌کم ۱۲ نویسه داشته باشد.");
  process.exit(1);
}

const confirmation = createInterface({ input: stdin, output: stdout });
const answer = await confirmation.question(
  `حساب مدیر ${email} در پایگاه‌داده تنظیم‌شده ایجاد یا به‌روزرسانی شود؟ (yes/no) `,
);
confirmation.close();

if (answer.trim().toLowerCase() !== "yes") {
  console.log("عملیات لغو شد.");
  process.exit(0);
}

try {
  await mongoose.connect(mongoUri);
  const users = mongoose.connection.collection("user_shops");
  const passwordHash = await hash(password, 12);
  const now = new Date();

  await users.updateOne(
    { email },
    {
      $set: { name, password: passwordHash, role: "ADMIN", updatedAt: now },
      $setOnInsert: { email, addresses: [], createdAt: now },
    },
    { upsert: true },
  );

  console.log(`حساب مدیر برای ${email} آماده شد.`);
} catch (error) {
  console.error("ساخت حساب مدیر ناموفق بود:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
