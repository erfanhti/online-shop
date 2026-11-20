import { getNotifications } from "@/actions/notificationActions";
import NotificationList from "@/components/modules/notifications/NotificationList";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import ErrorPage from "@/components/templates/ErrorPage";
import { connection } from "next/server";
import { Suspense } from "react";

export default function PanelNotificationsPage() {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <PanelNotificationsContent />
    </Suspense>
  );
}

async function PanelNotificationsContent() {
  await connection();

  try {
    const { notifications, hasMore } = await getNotifications();
    return <NotificationList notifications={notifications} hasMore={hasMore} />;
  } catch (error) {
    return (
      <ErrorPage
        error={
          (error instanceof Error ? error.message : undefined) ||
          "خطا در دریافت اعلان‌های پنل مدیریت"
        }
      />
    );
  }
}
