import { getNotifications } from "@/actions/notificationActions";
import NotificationList from "@/components/modules/notifications/NotificationList";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import ErrorPage from "@/components/templates/ErrorPage";
import { connection } from "next/server";
import { Suspense } from "react";

export default async function NotificationsPage() {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <NotificationsPageContent />
    </Suspense>
  );
}

async function NotificationsPageContent() {
  await connection();

  try {
    const { notifications } = await getNotifications();
    return <NotificationList notifications={notifications} />;
  } catch (error) {
    return <ErrorPage
      error={
        (error instanceof Error ? error.message : undefined) ||
        "خطا در دریافت اطلاعات صفحه اعلان ها  "
      }
    />;
  }
}
