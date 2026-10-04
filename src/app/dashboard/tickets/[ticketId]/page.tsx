import { notFound } from "next/navigation";
import { getTicketForUser } from "@/actions/ticketActions";
import TicketThread from "@/components/modules/tickets/TicketThread";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";
import ErrorPage from "@/components/templates/ErrorPage";

interface UserTicketDetailPageProps {
  params: Promise<{ ticketId: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function UserTicketDetailPage({
  params,
  searchParams,
}: UserTicketDetailPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="form" />}>
      <UserTicketDetailPageContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

async function UserTicketDetailPageContent({
  params,
  searchParams,
}: UserTicketDetailPageProps) {
  await connection();

  try {
    const { ticketId } = await params;
    const query = await searchParams;
    const data = await getTicketForUser(ticketId, Number(query.page) || 1);
    if (!data) notFound();
    return (
      <TicketThread
        ticket={data.ticket}
        messages={data.messages}
        currentPage={data.currentPage}
        totalPages={data.totalPages}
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
