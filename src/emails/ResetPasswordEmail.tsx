import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Heading,
  Hr,
  Preview,
} from "@react-email/components";

interface ResetPasswordEmailProps {
  resetUrl: string;
  userName: string;
}

export default function ResetPasswordEmail({
  resetUrl,
  userName,
}: ResetPasswordEmailProps) {
  return (
    <Html dir="rtl" lang="fa">
      <Head />
      <Preview>لینک بازیابی رمز عبور شما در نکست شاپ</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={logoText}>نکست شاپ</Heading>
          </Section>

          <Section style={section}>
            <Heading style={heading}>بازیابی رمز عبور</Heading>
            <Text style={paragraph}>
              {userName ? `${userName} عزیز، ` : ""}
              درخواستی برای بازیابی رمز عبور حساب کاربری شما ثبت شده است. برای
              تنظیم رمز عبور جدید روی دکمه زیر کلیک کنید.
            </Text>

            <div style={{ textAlign: "center" as const, margin: "24px 0" }}>
              <a href={resetUrl} style={button}>
                تنظیم رمز عبور جدید
              </a>
            </div>

            <Text style={warningText}>
              این لینک تا ۱۵ دقیقه دیگر معتبر است. اگر شما این درخواست را
              نداده‌اید، این ایمیل را نادیده بگیرید و رمز عبور شما تغییری نخواهد
              کرد.
            </Text>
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

const main = {
  backgroundColor: "#f4f4f5",
  fontFamily: "Tahoma, Arial, sans-serif",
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
const section = { ...rtlBase, padding: "24px" };
const heading = {
  ...rtlBase,
  fontSize: "18px",
  color: "#1f2937",
  marginBottom: "8px",
};
const paragraph = {
  ...rtlBase,
  fontSize: "14px",
  color: "#4b5563",
  lineHeight: "24px",
};
const warningText = {
  ...rtlBase,
  fontSize: "12px",
  color: "#9ca3af",
  lineHeight: "20px",
};
const hr = { borderColor: "#e5e7eb", margin: "0" };
const footer = {
  fontSize: "11px",
  color: "#9ca3af",
  textAlign: "center" as const,
  margin: 0,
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
