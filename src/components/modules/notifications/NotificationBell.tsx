"use client";

import { getNotifications } from "@/actions/notificationActions";
import { e2p } from "@/utils/replaceNumbers";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface NotificationBellProps {
  isAdmin?: boolean;
}

export default function NotificationBell({ isAdmin = false }: NotificationBellProps) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let mounted = true;
    let refreshGeneration = 0;
    const refreshCount = () => {
      const generation = ++refreshGeneration;
      getNotifications().then((result) => {
        if (mounted && generation === refreshGeneration) {
          setCount(result.unreadCount);
        }
      }).catch((error: unknown) => {
        console.error("Notification count refresh failed:", error);
      });
    };
    const refreshLatestNotifications = () => {
      window.dispatchEvent(new Event("notifications:refresh"));
    };
    refreshCount();
    const source = new EventSource("/api/notifications/stream");
    source.addEventListener("open", () => {
      refreshCount();
      refreshLatestNotifications();
    });
    source.addEventListener("notification", () => {
      refreshCount();
      refreshLatestNotifications();
    });
    window.addEventListener("notifications:changed", refreshCount);
    return () => {
      mounted = false;
      window.removeEventListener("notifications:changed", refreshCount);
      source.close();
    };
  }, []);
  return (
    <Link
      href={isAdmin ? "/panel/notifications" : "/dashboard/notifications"}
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
