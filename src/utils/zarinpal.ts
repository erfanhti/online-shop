const ZARINPAL_BASE = "https://sandbox.zarinpal.com/pg/v4/payment";
const MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID!;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL!;

interface ZarinpalResponse {
  data?: {
    code?: number;
    authority?: string;
    ref_id?: string;
  };
}

interface PaymentRequestSuccess {
  success: true;
  authority: string;
  paymentUrl: string;
}

interface PaymentRequestFailure {
  success: false;
  definitive: boolean;
  message: string;
}

type PaymentRequestResult = PaymentRequestSuccess | PaymentRequestFailure;

interface PaymentVerifySuccess {
  success: true;
  refId: string;
}

interface PaymentVerifyFailure {
  success: false;
  message: string;
}

type PaymentVerifyResult = PaymentVerifySuccess | PaymentVerifyFailure;

export async function requestPayment(
  amount: number,
  description: string,
  orderId: string,
  callbackPath: string = "/api/payment/verify",
): Promise<PaymentRequestResult> {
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
  if (!res.ok) {
    throw new Error(`Zarinpal payment request returned HTTP ${res.status}`);
  }
  // ... بقیه بدون تغییر

  const data = (await res.json()) as ZarinpalResponse;

  if (data.data?.code === 100 && data.data.authority) {
    return {
      success: true,
      authority: data.data.authority as string,
      paymentUrl: `https://sandbox.zarinpal.com/pg/StartPay/${data.data.authority}`,
    };
  }

  return {
    success: false,
    definitive: typeof data.data?.code === "number",
    message: "خطا در ایجاد درخواست پرداخت",
  };
}

export async function verifyPayment(
  authority: string,
  amount: number,
): Promise<PaymentVerifyResult> {
  const res = await fetch(`${ZARINPAL_BASE}/verify.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: MERCHANT_ID,
      amount: amount * 10,
      authority,
    }),
  });
  if (!res.ok) {
    throw new Error(`Zarinpal payment verification returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as ZarinpalResponse;

  if (data.data?.code === 100 || data.data?.code === 101) {
    return {
      success: true,
      refId: data.data.ref_id as string,
    };
  }

  return { success: false, message: "پرداخت تایید نشد" };
}
