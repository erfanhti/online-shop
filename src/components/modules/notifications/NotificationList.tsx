"use client";

import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/actions/notificationActions";
import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface NotificationListProps {
  notifications: Array<{
    _id: string;
    title: string;
    message: string;
    href: string;
    isRead: boolean;
    createdAt?: string;
  }>;
}

export default function NotificationList({
  notifications,
}: NotificationListProps) {
  const [, refresh] = useState(0);
  async function markAll() {
    await markAllNotificationsRead();
    refresh((value) => value + 1);
  }
  async function markOne(id: string) {
    await markNotificationRead(id);
    refresh((value) => value + 1);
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
        {notifications.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center shadow-md dark:border-gray-700 dark:bg-gray-800">
            <Bell className="mx-auto mb-3 text-gray-300" size={34} />
            <p className="text-sm text-gray-400">اعلانی وجود ندارد.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <Link
              key={notification._id}
              href={notification.href}
              onClick={() => markOne(notification._id)}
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
                    <p className="font-bold text-gray-800 dark:text-gray-200">
                      {notification.title}
                    </p>
                    {!notification.isRead && (
                      <span className="h-2 w-2 rounded-full bg-sky-600" />
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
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
    </div>
  );
}
