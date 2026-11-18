import { notFound } from "next/navigation";
import { getAdminUsers, getTicketForUser } from "@/actions/ticketActions";
import TicketThread from "@/components/modules/tickets/TicketThread";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";
import ErrorPage from "@/components/templates/ErrorPage";

interface AdminTicketDetailPageProps {
  params: Promise<{ ticketId: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function AdminTicketDetailPage({
  params,
  searchParams,
}: AdminTicketDetailPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="table" />}>
      <AdminTicketDetailPageContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

async function AdminTicketDetailPageContent({
  params,
  searchParams,
}: AdminTicketDetailPageProps) {
  await connection();

  try {
    const { ticketId } = await params;
    const query = await searchParams;
    const [data, admins] = await Promise.all([
      getTicketForUser(ticketId, Number(query.page) || 1),
      getAdminUsers(),
    ]);
    if (!data) notFound();
    return (
      <TicketThread
        ticket={data.ticket}
        messages={data.messages}
        currentPage={data.currentPage}
        totalPages={data.totalPages}
        isAdmin
        admins={admins}
        userName={data.userName}
      />
    );
  } catch (error) {
    return (
      <ErrorPage
        error={
          (error instanceof Error ? error.message : undefined) ||
          "خطا در دریافت اطلاعات صفحه مشخصات تیکت "
        }
      />
    );
  }
}
