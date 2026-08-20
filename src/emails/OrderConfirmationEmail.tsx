import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Heading,
  Row,
  Column,
  Hr,
  Preview,
} from "@react-email/components";
import type { OrderEmailData } from "@/actions/emailActions";

interface OrderConfirmationEmailProps {
  order: OrderEmailData;
}

export default function OrderConfirmationEmail({
  order,
}: OrderConfirmationEmailProps) {
  const {
    orderNumber,
    products = [],
    subtotal,
    discountAmount,
    shippingCost,
    totalPrice,
    shippingAddress,
    refId,
  } = order;

  const trackingUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/tracking`;

  return (
    <Html dir="rtl" lang="fa">
      <Head />
      <Preview>سفارش شما با شماره {orderNumber} با موفقیت ثبت شد</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* هدر */}
          <Section style={header}>
            <Heading style={logoText}>نکست شاپ</Heading>
          </Section>

          {/* پیام موفقیت */}
          <Section style={section}>
            <Heading style={heading}>پرداخت شما با موفقیت انجام شد ✅</Heading>
            <Text style={paragraph}>
              با تشکر از خرید شما، سفارش‌تان ثبت شد و در حال آماده‌سازی است.
            </Text>
          </Section>

          <Hr style={hr} />

          {/* اطلاعات سفارش */}
          <Section style={section}>
            <Row>
              <Column>
                <Text style={label}>شماره سفارش</Text>
                <Text style={value}>{orderNumber}</Text>
              </Column>
            </Row>
            {refId && (
              <Row>
                <Column>
                  <Text style={label}>شماره تراکنش</Text>
                  <Text style={value}>{refId}</Text>
                </Column>
              </Row>
            )}
          </Section>

          <Hr style={hr} />

          {/* لیست محصولات */}
          <Section style={section}>
            <Heading style={subHeading}>محصولات سفارش</Heading>
            {products.map((item, i) => (
              <Row key={i} style={productRow}>
                <Column>
                  <Text style={productName}>{item.name}</Text>
                  <Text style={productMeta}>
                    {item.quantity} عدد × {item.price.toLocaleString("fa-IR")}{" "}
                    تومان
                  </Text>
                </Column>
                <Column align="right">
                  <Text style={productPrice}>
                    {(item.price * item.quantity).toLocaleString("fa-IR")} تومان
                  </Text>
                </Column>
              </Row>
            ))}
          </Section>

          <Hr style={hr} />

          {/* خلاصه مالی */}
          <Section style={section}>
            <Row>
              <Column>
                <Text style={summaryLabel}>جمع محصولات</Text>
              </Column>
              <Column align="right">
                <Text style={summaryValue}>
                  {subtotal?.toLocaleString("fa-IR")} تومان
                </Text>
              </Column>
            </Row>
            {discountAmount > 0 && (
              <Row>
                <Column>
                  <Text style={summaryLabel}>تخفیف</Text>
                </Column>
                <Column align="right">
                  <Text style={{ ...summaryValue, color: "#16a34a" }}>
                    - {discountAmount?.toLocaleString("fa-IR")} تومان
                  </Text>
                </Column>
              </Row>
            )}
            <Row>
              <Column>
                <Text style={summaryLabel}>هزینه ارسال</Text>
              </Column>
              <Column align="right">
                <Text style={summaryValue}>
                  {shippingCost?.toLocaleString("fa-IR")} تومان
                </Text>
              </Column>
            </Row>
            <Hr style={hr} />
            <Row>
              <Column>
                <Text style={totalLabel}>مبلغ نهایی</Text>
              </Column>
              <Column align="right">
                <Text style={totalValue}>
                  {totalPrice?.toLocaleString("fa-IR")} تومان
                </Text>
              </Column>
            </Row>
          </Section>

          <Hr style={hr} />

          {/* آدرس تحویل */}
          {shippingAddress && (
            <Section style={section}>
              <Heading style={subHeading}>آدرس تحویل</Heading>
              <Text style={paragraph}>
                {shippingAddress.title} — {shippingAddress.phoneNumber}
                <br />
                {shippingAddress.province}، {shippingAddress.city}
                <br />
                {shippingAddress.fullAddress}
              </Text>
            </Section>
          )}

          {/* لینک پیگیری */}
          <Section style={{ ...section, textAlign: "center" as const }}>
            <a href={trackingUrl} style={button}>
              پیگیری سفارش
            </a>
          </Section>

          <Hr style={hr} />

          <Section style={section}>
            <Text style={footer}>
              این ایمیل به‌صورت خودکار از سمت فروشگاه نکست شاپ ارسال شده است.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
const rtlBase = { direction: "rtl" as const, textAlign: "right" as const };

// ── استایل‌ها ──
const main = {
  backgroundColor: "#f4f4f5",
  fontFamily: "Tahoma, Arial, sans-serif",
  dir: "rtl" as const,
};
const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  maxWidth: "560px",
  borderRadius: "12px",
  overflow: "hidden",
};
const header = {
  backgroundColor: "#0369a1",
  padding: "24px",
  textAlign: "center" as const,
};
const logoText = {
  color: "#ffffff",
  fontSize: "22px",
  fontWeight: "bold",
  margin: 0,
};
const section = { padding: "20px 24px" };
const heading = {
  ...rtlBase,
  fontSize: "18px",
  color: "#1f2937",
  marginBottom: "8px",
};
const subHeading = {
  ...rtlBase,
  fontSize: "15px",
  color: "#1f2937",
  marginBottom: "12px",
  fontWeight: "bold" as const,
};
const paragraph = {
  ...rtlBase,
  fontSize: "14px",
  color: "#4b5563",
  lineHeight: "24px",
};
const hr = { borderColor: "#e5e7eb", margin: "0" };
const label = {
  ...rtlBase,
  fontSize: "12px",
  color: "#9ca3af",
  margin: "0 0 4px 0",
};
const value = {
  ...rtlBase,
  fontSize: "14px",
  color: "#1f2937",
  fontWeight: "bold" as const,
  margin: 0,
  fontFamily: "monospace",
};
const productRow = {
  ...rtlBase,
  padding: "8px 0",
  borderBottom: "1px solid #f3f4f6",
};
const productName = {
  ...rtlBase,
  fontSize: "14px",
  color: "#1f2937",
  margin: 0,
  fontWeight: "bold" as const,
};
const productMeta = {
  ...rtlBase,
  fontSize: "12px",
  color: "#9ca3af",
  margin: "4px 0 0 0",
};
const productPrice = {
  ...rtlBase,
  fontSize: "14px",
  color: "#1f2937",
  margin: 0,
};
const summaryLabel = {
  ...rtlBase,
  fontSize: "13px",
  color: "#6b7280",
  margin: "4px 0",
};
const summaryValue = {
  ...rtlBase,
  fontSize: "13px",
  color: "#1f2937",
  margin: "4px 0",
};
const totalLabel = {
  ...rtlBase,
  fontSize: "15px",
  color: "#1f2937",
  fontWeight: "bold" as const,
  margin: "8px 0",
};
const totalValue = {
  ...rtlBase,
  fontSize: "16px",
  color: "#16a34a",
  fontWeight: "bold" as const,
  margin: "8px 0",
};
const button = {
  backgroundColor: "#0369a1",
  color: "#ffffff",
  padding: "12px 28px",
  borderRadius: "10px",
  textDecoration: "none",
  fontSize: "14px",
  fontWeight: "bold" as const,
  display: "inline-block",
};
const footer = {
  fontSize: "11px",
  color: "#9ca3af",
  textAlign: "center" as const,
  margin: 0,
};
