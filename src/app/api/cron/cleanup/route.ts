import { cleanupExpiredPayments } from "@/utils/cleanupExpiredPayments";

export async function GET(request: Request): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return Response.json({ success: false }, { status: 401 });
  }

  try {
    const result = await cleanupExpiredPayments();
    return Response.json({ success: true, ...result });
  } catch (error) {
    console.error("Vercel cron cleanup failed:", error);
    return Response.json({ success: false }, { status: 500 });
  }
}
