import z from "zod";

export const signupSchema = z
  .object({
    name: z.string().trim().min(3, "نام شما باید حداقل شامل 3 کاراکتر باشد"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("فرمت ایمیل وارد شده صحیح نیست!"),
    password: z
      .string()
      .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
      .regex(/[A-Za-z]/, "رمز عبور باید حداقل شامل یک حرف انگلیسی باشد")
      .regex(/[0-9]/, "رمز عبور باید حداقل شامل یک عدد باشد"),
    confirmPassword: z.string().min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  });
export type SignupInput = z.infer<typeof signupSchema>;

export const signinSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("فرمت ایمیل وارد شده صحیح نیست!"),
  password: z.string().min(5, "رمز عبور باید شامل حداقل 5 کاراکتر باشد"),
});
export type SigninInput = z.infer<typeof signinSchema>;

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "عنوان محصول باید حداقل 2 کاراکتر باشد"),
    description: z.string().trim().min(1, "وارد کردن توضیحات الزامی است"),
    category: z.string().trim().min(1, "وارد کردن دسته بندی الزامی است"),
    isActive: z.boolean({ error: "وضعیت محصول را مشخص کنید" }),
    price: z.coerce.number().positive("قیمت باید عدد مثبت باشد"),
    discount: z.coerce
      .number()
      .min(0, "مقدار تخفیف باید بین ۰ تا ۱۰۰ باشد")
      .max(100, "مقدار تخفیف باید عددی مثبت بین 1 تا 100 باشد")
      .default(0),
    discountDurationHours: z.union([
      z.literal(0),
      z.literal(12),
      z.literal(24),
      z.literal(48),
      z.literal(168),
    ]),
    stock: z.coerce
      .number()
      .int()
      .min(0, "موجودی محصول نمیتواند عدد منفی باشد")
      .max(100, "نهایت تعداد موجودی محصول 100 عدد است"),
    brand: z.string().trim().min(1, "وارد کردن برند الزامی است"),
    rating: z.coerce.number().int().min(0).max(5).default(0),
    images: z
      .array(
        z.object({
          url: z
            .string({ error: "وارد کردن لینک الزامی است" })
            .url({ error: "لینک عکس معتبر نیست" })
            .trim(),
        }),
      )
      .min(1, "وارد کردن حداقل یک عکس برای محصول الزامی است"),
    specs: z
      .array(
        z.object({
          key: z
            .string({ error: "وارد کردن مشخصه الزامی است" })
            .min(1, "مقدار مشخصه را وارد کنید")
            .max(32, "مقدار مشخصه حداکثر میتواند 32 کاراکتر باشد")
            .trim(),
          value: z
            .string({ error: "وارد کردن توضیحات الزامی است" })
            .min(1, "توضیحات مشخصه را وارد کنید")
            .max(220, "توضیحات میتواند حداکثر 220 کاراکتر باشد")
            .trim(),
        }),
      )
      .min(1, "وارد کردن حداقل یک مشخصه الزامی است"),
  })
  .refine(
    (data) => {
      const discountAmount = (data.price * (data.discount || 0)) / 100;
      const finalPrice = data.price - discountAmount;

      return finalPrice > 0;
    },
    {
      error: "میزان تخفیف نمی‌تواند کل قیمت محصول را صفر یا منفی کند",
      path: ["discount"],
    },
  );

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  parentId: z.string().trim().nullable().optional(),
  name: z.string().trim().min(2, "نام دسته بندی حداقل 2 کاراکتر باید باشد"),
  slug: z.string().trim().min(2).toLowerCase(),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const filterSchema = z.object({
  discountPrice: z.coerce
    .number()
    .int()
    .max(100, "حداکثر مقدار تخفیف 100 است")
    .min(0, "مقدار تخفیف نمیتواند عدد منفی باشد"),

  stock: z.coerce.number().int().min(0, "مقدار موجودی نمیتواند عدد منفی باشد"),

  rating: z.coerce
    .number()
    .int()
    .min(0, "امتیاز نمیتواند عدد منفی باشد")
    .max(5, "حداکثر مقدار امتیاز 5 است"),
});

export type FilterInput = z.infer<typeof filterSchema>;

export const editUserSchema = z.object({
  name: z.string().trim().min(3, "نام باید حداقل شامل 3 کاراکتر باشد"),
});

export type EditUserInput = z.infer<typeof editUserSchema>;

export const checkoutSchema = z.object({
  paymentMethod: z.enum(["card", "wallet"]),
  couponCode: z
    .string()
    .max(20, "کد تخفیف نباید بیشتر از ۲۰ کاراکتر باشد")
    .optional()
    .nullable(),
  notes: z
    .string()
    .max(500, "یادداشت نباید بیشتر از ۵۰۰ کاراکتر باشد")
    .optional()
    .nullable(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const couponSchema = z.object({
  type: z.enum(["percentage", "free_shipping"]).default("percentage"),
  code: z.string().uppercase().trim().min(1, "وارد کردن کد تخفیف اجباری است"),

  percent: z.coerce
    .number()
    .min(1, "درصد باید بین ۱ تا ۱۰۰ باشد")
    .max(100, "درصد باید بین ۱ تا ۱۰۰ باشد"),

  maxUse: z.coerce
    .number()
    .min(1, "این مقدار باید بیشتر از ۱ باشد")
    .optional()
    .nullable(),
});

export type CouponInput = z.infer<typeof couponSchema>;

const optionalText = z.string().trim().optional().or(z.literal(""));

const iranMobileRegex = /^(?:(?:0?9)|(?:\+?989))\d{9}$/;

const iranMobileSchema = z.preprocess(
  (value: unknown) => {
    if (typeof value !== "string") return value;
    const phoneNumber = value.trim();
    if (!iranMobileRegex.test(phoneNumber)) return phoneNumber;
    const nationalNumber = phoneNumber.replace(/^\+?98/, "");
    return nationalNumber.startsWith("0")
      ? nationalNumber
      : `0${nationalNumber}`;
  },
  z
    .union([
      z.literal(""),
      z.string().regex(/^09\d{9}$/, "شماره موبایل را به‌صورت صحیح وارد کنید"),
    ])
    .optional(),
);
export const profileSchema = z.object({
  name: z.string().trim().min(3, "نام باید حداقل ۳ کاراکتر باشد"),
  email: z.string().trim().toLowerCase().email("فرمت ایمیل صحیح نیست"),
  nationalCode: optionalText.refine(
    (value) => value === "" || value === undefined || /^\d{10}$/.test(value),
    "کد ملی باید دقیقاً ۱۰ رقم باشد",
  ),
  province: optionalText,
  city: optionalText,
  phoneNumber: iranMobileSchema,
  gender: z.enum(["male", "female", "other"]).optional().or(z.literal("")),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().trim().min(1, "رمز عبور فعلی الزامی است"),
    newPassword: z
      .string()
      .trim()
      .min(8, "رمز عبور جدید باید حداقل ۸ کاراکتر باشد")
      .regex(/[A-Za-z]/, "رمز عبور جدید باید حداقل شامل یک حرف انگلیسی باشد")
      .regex(/[0-9]/, "رمز عبور جدید باید حداقل شامل یک عدد باشد"),
    confirmPassword: z.string().trim().min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "رمز عبور جدید و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  });

export type PasswordInput = z.infer<typeof passwordSchema>;

export const addressSchema = z.object({
  title: z.string().trim().min(2, "عنوان آدرس باید حداقل ۲ کاراکتر باشد"),
  province: z.string().trim().min(2, "استان را وارد کنید"),
  city: z.string().trim().min(2, "شهر را وارد کنید"),
  fullAddress: z
    .string()
    .trim()
    .min(10, "آدرس کامل باید حداقل ۱۰ کاراکتر باشد"),
  postalCode: z
    .string()
    .regex(/^\d{10}$/, { error: "کد پستی باید ۱۰ رقم باشد" }),
  phoneNumber: z
    .string()
    .regex(iranMobileRegex, { error: "شماره موبایل را به‌صورت صحیح وارد کنید" })
    .transform((phoneNumber) => {
      const nationalNumber = phoneNumber.replace(/^\+?98/, "");
      return nationalNumber.startsWith("0")
        ? nationalNumber
        : `0${nationalNumber}`;
    }),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const shippingMethodSchema = z.object({
  value: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "این مقدار باید حداقل ۳ کاراکتر باشد")
    .regex(/^[a-z0-9_-]+$/, {
      error: "فقط حروف انگلیسی کوچک، اعداد، - و _ مجاز هستند",
    }),
  label: z.string().trim().min(3, "این مقدار باید حداقل ۳ کاراکتر باشد"),
  price: z.coerce.number().min(0, "حداقل مقدار هزینه ۰ میتواند باشد").int(),
  time: z.string().trim().min(3, "این مقدار باید حداقل ۳ کاراکتر باشد"),
});

export type ShippingMethodInput = z.infer<typeof shippingMethodSchema>;

export const walletChargeSchema = z.object({
  amount: z.coerce
    .number({ error: "مبلغ وارد شده معتبر نیست" })
    .min(100000, "حداقل مبلغ شارژ کیف پول ۱۰۰,۰۰۰ تومان است"),
});
export type WalletChargeInput = z.infer<typeof walletChargeSchema>;

export const adminWalletSchema = z.object({
  userId: z.string().min(1, "کاربر مورد نظر یافت نشد"),
  action: z.enum(["add", "deduct"], {
    error: "نوع عملیات نامعتبر است",
  }),
  amount: z.coerce
    .number({ error: "مبلغ وارد شده معتبر نیست" })
    .positive("مبلغ باید عددی مثبت باشد"),
  description: z
    .string()
    .max(200, "یادداشت نباید بیشتر از ۲۰۰ کاراکتر باشد")
    .optional()
    .nullable(),
});
export type AdminWalletInput = z.infer<typeof adminWalletSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("فرمت ایمیل وارد شده صحیح نیست!"),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
      .regex(/[A-Za-z]/, "رمز عبور باید حداقل شامل یک حرف انگلیسی باشد")
      .regex(/[0-9]/, "رمز عبور باید حداقل شامل یک عدد باشد"),
    confirmPassword: z.string().min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
