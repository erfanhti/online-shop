import { cleanupExpiredPayments } from "@/utils/cleanupExpiredPayments";
import {
  processReviewStatsRepairs,
  reconcileReviewStatsBatch,
} from "@/utils/reviewStats";

export async function GET(request: Request): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return Response.json({ success: false }, { status: 401 });
  }

  try {
    const [cleanupResult, queuedReviewStats, reconciledReviewStats] = await Promise.all([
      cleanupExpiredPayments(),
      processReviewStatsRepairs(),
      reconcileReviewStatsBatch(),
    ]);
    return Response.json({
      success: true,
      ...cleanupResult,
      reviewStats: {
        queued: queuedReviewStats,
        reconciled: reconciledReviewStats,
      },
    });
  } catch (error) {
    console.error("Vercel cron cleanup failed:", error);
    return Response.json({ success: false }, { status: 500 });
  }
}
