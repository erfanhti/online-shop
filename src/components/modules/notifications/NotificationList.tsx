"use client";

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/actions/notificationActions";
import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useEffect, useState, type MouseEvent } from "react";

interface NotificationListProps {
  notifications: NotificationItem[];
  hasMore: boolean;
}

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  href: string;
  isRead: boolean;
  createdAt?: string;
}

export default function NotificationList({
  notifications,
  hasMore: initialHasMore,
}: NotificationListProps) {
  const router = useRouter();
  const [items, setItems] = useState(notifications);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  useEffect(() => {
    let mounted = true;
    let refreshGeneration = 0;
    const refreshLatest = () => {
      const generation = ++refreshGeneration;
      getNotifications().then((result) => {
        if (!mounted || generation !== refreshGeneration) return;
        setItems((current) => {
          const byId = new Map(current.map((item) => [item._id, item]));
          for (const item of result.notifications) byId.set(item._id, item);
          return [...byId.values()].sort((first, second) => {
            const dateDifference =
              new Date(second.createdAt ?? 0).getTime() -
              new Date(first.createdAt ?? 0).getTime();
            return dateDifference || second._id.localeCompare(first._id);
          });
        });
        setHasMore(result.hasMore);
      }).catch((error: unknown) => {
        console.error("Notification list refresh failed:", error);
      });
    };
    window.addEventListener("notifications:refresh", refreshLatest);
    return () => {
      mounted = false;
      window.removeEventListener("notifications:refresh", refreshLatest);
    };
  }, []);
  async function markAll() {
    try {
      const result = await markAllNotificationsRead();
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      setItems((current) => current.map((item) => ({ ...item, isRead: true })));
      window.dispatchEvent(new Event("notifications:changed"));
    } catch {
      toast.error("خواندن اعلان‌ها انجام نشد. دوباره تلاش کنید.");
    }
  }
  async function markOne(id: string) {
    try {
      const result = await markNotificationRead(id);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      setItems((current) => current.map((item) => item._id === id ? { ...item, isRead: true } : item));
      window.dispatchEvent(new Event("notifications:changed"));
    } catch {
      toast.error("خواندن اعلان انجام نشد. دوباره تلاش کنید.");
    }
  }
  async function openNotification(
    event: MouseEvent<HTMLAnchorElement>,
    notification: NotificationItem,
  ) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    if (!notification.isRead) await markOne(notification._id);
    router.push(notification.href);
  }
  async function loadMore() {
    const lastItem = items.at(-1);
    if (!lastItem?.createdAt) return;
    setIsLoadingMore(true);
    try {
      const result = await getNotifications({
        createdAt: lastItem.createdAt,
        id: lastItem._id,
      });
      setItems((current) => {
        const existingIds = new Set(current.map((item) => item._id));
        return [
          ...current,
          ...result.notifications.filter((item) => !existingIds.has(item._id)),
        ];
      });
      setHasMore(result.hasMore);
    } catch {
      toast.error("دریافت اعلان‌های قدیمی‌تر انجام نشد.");
    } finally {
      setIsLoadingMore(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
        <h1 className="flex items-center gap-3 text-xl font-bold text-gray-800 dark:text-gray-200">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
            <Bell size={20} />
          </span>
          اعلان‌ها
        </h1>
        <button
          onClick={markAll}
          className="flex items-center gap-2 rounded-xl border border-sky-200 px-4 py-2 text-sm text-sky-400 hover:border-sky-300 hover:text-sky-500 dark:border-sky-300 dark:text-sky-300 dark:hover:border-sky-400 dark:hover:text-sky-400 cursor-pointer transition"
        >
          <CheckCheck size={16} />
          خواندن همه
        </button>
      </div>
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center shadow-md dark:border-gray-700 dark:bg-gray-800">
            <Bell className="mx-auto mb-3 text-gray-300" size={34} />
            <p className="text-sm text-gray-400">اعلانی وجود ندارد.</p>
          </div>
        ) : (
          items.map((notification) => (
            <Link
              key={notification._id}
              href={notification.href}
              onClick={(event) => void openNotification(event, notification)}
              className={`block rounded-2xl border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${notification.isRead ? "border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-800" : "border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/30"}`}
            >
              <div className="flex gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${notification.isRead ? "bg-gray-100 text-gray-400 dark:bg-gray-700" : "bg-sky-600 text-white"}`}
                >
                  <Bell size={17} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 wrap-anywhere font-bold text-gray-800 dark:text-gray-200">
                      {notification.title}
                    </p>
                    {!notification.isRead && (
                      <span className="h-2 w-2 rounded-full bg-sky-600" />
                    )}
                  </div>
                  <p className="mt-1 wrap-anywhere text-sm leading-6 text-gray-600 dark:text-gray-300">
                    {notification.message}
                  </p>
                  {notification.createdAt && (
                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(notification.createdAt).toLocaleString("fa-IR")}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={loadMore}
          disabled={isLoadingMore}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-sky-700 transition hover:bg-sky-50 disabled:cursor-wait disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-sky-300 dark:hover:bg-gray-700"
        >
          {isLoadingMore ? "در حال دریافت..." : "نمایش اعلان‌های قدیمی‌تر"}
        </button>
      )}
    </div>
  );
}
