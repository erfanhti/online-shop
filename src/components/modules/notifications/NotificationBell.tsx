"use client";

import { getNotifications } from "@/actions/notificationActions";
import { e2p } from "@/utils/replaceNumbers";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let mounted = true;
    getNotifications().then((result) => {
      if (mounted) setCount(result.unreadCount);
    });
    const source = new EventSource("/api/notifications/stream");
    source.addEventListener("open", () => {
      getNotifications().then((result) => {
        if (mounted) setCount(result.unreadCount);
      });
    });
    source.addEventListener("notification", () =>
      setCount((value) => value + 1),
    );
    return () => {
      mounted = false;
      source.close();
    };
  }, []);
  return (
    <Link
      href="/dashboard/notifications"
      aria-label="اعلان‌ها"
      className="group relative rounded-2xl p-2.5 shadow-md text-sky-600 dark:text-sky-400 hover:text-white hover:bg-sky-600 bg-sky-50 dark:bg-sky-950/60 transition"
    >
      <Bell className="transition-colors" strokeWidth={1.5} />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-500 px-1 text-center text-[12px] font-bold leading-5 text-white shadow-sm">
          {count > 99 ? "۹۹+" : e2p(count)}
        </span>
      )}
    </Link>
  );
}
