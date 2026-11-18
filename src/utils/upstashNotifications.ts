import {
  publishNotification,
  type NotificationEvent,
} from "@/utils/notificationBus";

const CHANNEL_PREFIX = "next-shop:notifications:";

export function getNotificationChannel(recipientId: string): string {
  return `${CHANNEL_PREFIX}${recipientId}`;
}

export function getUpstashRedisConfig(): {
  restUrl: string;
  restToken: string;
} | null {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  return restUrl && restToken ? { restUrl, restToken } : null;
}

export function getUpstashSubscribeUrl(recipientId: string): string | null {
  const config = getUpstashRedisConfig();
  if (!config) return null;

  return `${config.restUrl}/subscribe/${encodeURIComponent(getNotificationChannel(recipientId))}`;
}

export async function publishNotificationEvent(
  event: NotificationEvent,
): Promise<void> {
  const config = getUpstashRedisConfig();

  if (!config) {
    publishNotification(event);
    return;
  }

  try {
    const response = await fetch(
      `${config.restUrl}/publish/${encodeURIComponent(getNotificationChannel(event.recipientId))}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.restToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`Upstash publish failed with status ${response.status}`);
    }
  } catch (error) {
    console.error("Notification realtime publish failed:", error);
    publishNotification(event);
  }
}
