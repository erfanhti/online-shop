import Notification, { type NotificationType } from "@/models/Notification";
import { publishNotificationEvent } from "@/utils/upstashNotifications";

interface CreateNotificationInput {
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string;
  entityType: "ticket" | "order" | "review";
  entityId: string;
  eventKey: string;
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<void> {
  try {
    const existing = await Notification.findOne({
      eventKey: input.eventKey,
    }).lean();
    if (existing) return;

    let notification;
    try {
      notification = await Notification.create(input);
    } catch (error: unknown) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
      )
        return;
      throw error;
    }

    if (!notification) return;
    await publishNotificationEvent({
      notificationId: notification._id.toString(),
      recipientId: notification.recipientId.toString(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      href: notification.href,
      createdAt:
        notification.createdAt?.toISOString() ?? new Date().toISOString(),
    });
  } catch (error: unknown) {
    console.error("Notification creation failed:", error);
  }
}
