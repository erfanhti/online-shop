"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Notification from "@/models/Notification";
import connectDB from "@/utils/connectDB";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

const serialize = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

async function getUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

export async function getNotifications(page = 1) {
  const userId = await getUserId();
  if (!userId) return { notifications: [], unreadCount: 0, totalPages: 0 };
  await connectDB();
  const limit = 20;
  const safePage = Math.max(1, page);
  const [notifications, unreadCount, total] = await Promise.all([
    Notification.find({ recipientId: userId }).sort({ createdAt: -1 }).skip((safePage - 1) * limit).limit(limit).lean(),
    Notification.countDocuments({ recipientId: userId, isRead: false }),
    Notification.countDocuments({ recipientId: userId }),
  ]);
  return serialize({ notifications, unreadCount, totalPages: Math.ceil(total / limit) });
}

export async function markNotificationRead(notificationId: string) {
  const userId = await getUserId();
  if (!userId) return { success: false, message: "لطفاً ابتدا وارد حساب کاربری شوید." };
  await connectDB();
  await Notification.updateOne({ _id: notificationId, recipientId: userId }, { isRead: true, readAt: new Date() });
  revalidatePath("/dashboard/notifications");
  return { success: true, message: "اعلان خوانده شد." };
}

export async function markAllNotificationsRead() {
  const userId = await getUserId();
  if (!userId) return { success: false, message: "لطفاً ابتدا وارد حساب کاربری شوید." };
  await connectDB();
  await Notification.updateMany({ recipientId: userId, isRead: false }, { isRead: true, readAt: new Date() });
  revalidatePath("/dashboard/notifications");
  return { success: true, message: "همه اعلان‌ها خوانده شدند." };
}
