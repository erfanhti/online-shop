import mongoose from "mongoose";

export interface NotificationUser {
  id: string;
  role: string;
}

export function getNotificationFilter(
  user: NotificationUser,
): Record<string, unknown> {
  const filter: Record<string, unknown> = {
    recipientId: new mongoose.Types.ObjectId(user.id),
  };
  if (user.role !== "ADMIN") {
    filter.type = { $nin: ["new_order", "new_review"] };
  }
  return filter;
}
