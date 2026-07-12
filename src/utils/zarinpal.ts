//@ts-nocheck

const ZARINPAL_BASE = "https://sandbox.zarinpal.com/pg/v4/payment";
const MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL!;

export async function requestPayment(
  amount: number,
  description: string,
  orderId: string,
  callbackPath: string = "/api/payment/verify",
) {
  const res = await fetch(`${ZARINPAL_BASE}/request.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: MERCHANT_ID,
      amount: amount * 10,
      description,
      callback_url: `${BASE_URL}${callbackPath}?orderId=${orderId}`,
    }),
  });
  // ... بقیه بدون تغییر

  const data = await res.json();

  if (data.data?.code === 100) {
    return {
      success: true,
      authority: data.data.authority,
      paymentUrl: `https://sandbox.zarinpal.com/pg/StartPay/${data.data.authority}`,
    };
  }

  return { success: false, message: "خطا در ایجاد درخواست پرداخت" };
}

export async function verifyPayment(authority: string, amount: number) {
  const res = await fetch(`${ZARINPAL_BASE}/verify.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: MERCHANT_ID,
      amount: amount * 10,
      authority,
    }),
  });

  const data = await res.json();

  if (data.data?.code === 100 || data.data?.code === 101) {
    return {
      success: true,
      refId: data.data.ref_id,
    };
  }

  return { success: false, message: "پرداخت تایید نشد" };
}
