"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Notification from "@/models/Notification";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { getNotificationFilter, type NotificationUser } from "@/utils/notificationFilters";

const serialize = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

interface NotificationCursor {
  createdAt: string;
  id: string;
}

async function getUser(): Promise<NotificationUser | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id || !mongoose.isValidObjectId(id)) return null;
  return { id, role: session.user.role };
}

export async function getNotifications(cursorInput?: NotificationCursor | null) {
  const user = await getUser();
  if (!user) return { notifications: [], unreadCount: 0, hasMore: false };
  await connectDB();
  const limit = 20;
  const cursor =
    cursorInput &&
    typeof cursorInput.id === "string" &&
    typeof cursorInput.createdAt === "string" &&
    mongoose.isValidObjectId(cursorInput.id) &&
    Number.isFinite(Date.parse(cursorInput.createdAt))
      ? {
          createdAt: new Date(cursorInput.createdAt),
          id: new mongoose.Types.ObjectId(cursorInput.id),
        }
      : null;
  const filter = getNotificationFilter(user);
  const cursorFilter = cursor
    ? {
        $or: [
          { createdAt: { $lt: cursor.createdAt } },
          { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
        ],
      }
    : {};
  const [rows, unreadCount] = await Promise.all([
    Notification.find({ ...filter, ...cursorFilter })
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .lean(),
    Notification.countDocuments({ ...filter, isRead: false }),
  ]);
  const hasMore = rows.length > limit;
  return serialize({
    notifications: hasMore ? rows.slice(0, limit) : rows,
    unreadCount,
    hasMore,
  });
}

export async function markNotificationRead(notificationId: string) {
  const user = await getUser();
  if (!user) return { success: false, message: "لطفاً ابتدا وارد حساب کاربری شوید." };
  if (!mongoose.isValidObjectId(notificationId)) {
    return { success: false, message: "شناسه اعلان معتبر نیست." };
  }
  await connectDB();
  const filter = {
    _id: new mongoose.Types.ObjectId(notificationId),
    ...getNotificationFilter(user),
  };
  const result = await Notification.updateOne(
    { ...filter, isRead: false },
    { $set: { isRead: true, readAt: new Date() } },
  );
  const alreadyRead =
    result.matchedCount === 0 &&
    (await Notification.exists({ ...filter, isRead: true }));
  revalidatePath("/dashboard/notifications");
  revalidatePath("/panel/notifications");
  return result.matchedCount > 0 || Boolean(alreadyRead)
    ? { success: true, message: "اعلان خوانده شد." }
    : { success: false, message: "اعلان پیدا نشد." };
}

export async function markAllNotificationsRead() {
  const user = await getUser();
  if (!user) return { success: false, message: "لطفاً ابتدا وارد حساب کاربری شوید." };
  await connectDB();
  await Notification.updateMany(
    { ...getNotificationFilter(user), isRead: false },
    { isRead: true, readAt: new Date() },
  );
  revalidatePath("/dashboard/notifications");
  revalidatePath("/panel/notifications");
  return { success: true, message: "همه اعلان‌ها خوانده شدند." };
}
