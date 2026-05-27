//@ts-nocheck
import z from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(3, "نام شما باید حداقل شامل 3 کاراکتر باشد"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("فرمت ایمیل وارد شده صحیح نیست!"),
  password: z.string().min(5, "رمز عبور باید شامل حدافل 5 کاراکتر باشد"),
});

export const signinSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("فرمت ایمیل وارد شده صحیح نیست!"),
  password: z.string().min(5, "رمز عبور باید شامل حدافل 5 کاراکتر باشد"),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "عنوان محصول باید حداقل 2 کاراکتر باشد"),
    description: z.string().min(1, "وارد کردن توضیحات الزامی است"),
    category: z.string().min(1, "وارد کردن دسته بندی الزامی است"),
    isActive: z.coerce.boolean("وضعیت محصول را مشخص کنید"),
    price: z.coerce.number().positive("قیمت باید عدد مثبت باشد"),
    discountPrice: z.coerce
      .number()
      .min(0, "مقدار تخفیف باید عدد مثبت باشد")
      .default(0)
      .optional(),
    stock: z.coerce
      .number()
      .min(0, "موجودی محصول نمیتواند عدد منفی باشد   ")
      .max(100, "نهایت تعداد موجودی محصول 100 عدد است")
      .int(),
    brand: z.string().min(1, "وارد کردن برند الزامی است"),
    rating: z.coerce.number().int().default(0),
    images: z
      .array(
        z.object({
          url: z
            .string({ required_errors: "وارد کردن لینک الزامی است" })
            .url("لینک عکس معتبر نیست")
            .min(1, "aaaa")
            .trim(),
        }),
      )
      .min(1, "وارد کردن حداقل یک عکس برای محصول الزامی است"),
    specs: z
      .array(
        z.object({
          key: z
            .string({ required_errors: "وارد کردن مشخصه الزامی است" })
            .min(1, "مقدار مشخصه را وارد کنید")
            .max(32, "مقدار مشخصه حداکثر میتواند 32 کاراکتر باشد")
            .trim(),
          value: z
            .string({ required_errors: "وارد کردن توضیحات الزامی است" })
            .min(1, "توضیحات مشخصه را وارد کنید")
            .max(220, "توضیحات میتواند حداکثر 220 کاراکتر باشد")
            .trim(),
        }),
      )
      .min(1, "وارد کردن حداقل یک مشخصه الزامی است"),
  })
  .refine(
    (data) => {
      if (data.discountPrice && data.discountPrice >= data.price) return false;

      return true;
    },
    {
      message: "قیمت محصول با تخفیف باید کمتر از قیمت اصلی محصول باشد",
      path: ["discountPrice"],
    },
  );

export const categorySchema = z.object({
  name: z.string().min(2, "نام دسته بندی حداقل 2 کاراکتر باید باشد").trim(),
  slug: z.string().min(2).toLowerCase().trim(),
});

export const filterSchema = z.object({
  discountPrice: z.coerce
    .number()
    .max(100, "حداکثر مقدار تخفیف 100 است")
    .min(0, "مقدار تخفیف نمیتواند عدد منفی باشد")
    .int(),

  stock: z.coerce.number().min(0, "مقدار موجودی نمیتواند عدد منفی باشد").int(),
  rating: z.coerce
    .number()
    .min(0, "امتیاز نمیتواند عدد منفی باشد")
    .max(5, "حداکثر مقدار امتیاز 5 است")
    .int(),
});

export const editUserSchema = z.object({
  name: z.string().trim().min(3, "نام باید حداقل شامل 3 کاراکتر باشد"),
});
