interface ValueLabel {
  value: string;
  label: string;
}

const values: ValueLabel[] = [
  { value: "customer_request", label: "درخواست مشتری" },
  { value: "out_of_stock", label: "عدم موجودی کالا" },
  { value: "payment_issue", label: "مشکل در پرداخت" },
  { value: "shipping_issue", label: "مشکل در ارسال" },
  { value: "price_too_high", label: "قیمت بالا" },
  { value: "delivery_too_long", label: "مدت زیاد ارسال" },
  { value: "no_longer_needed", label: "عدم احتیاج به محصول" },
  { value: "shipping_cost_too_high", label: "هزینه بالای ارسال و بسته‌بندی" },
  { value: "ADMIN", label: "مدیر سایت" },
  { value: "USER", label: "کاربر" },
  { value: "other", label: "سایر" },
];

export function mapValueToLabel(
  value: string | undefined | null,
): string | null | undefined {
  return values.find((i) => i.value === value)?.label || value;
}
