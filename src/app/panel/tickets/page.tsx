import Link from "next/link";
import { Headphones, Ticket as TicketIcon } from "lucide-react";
import { getAdminTickets, getAdminUsers } from "@/actions/ticketActions";
import AdminTicketFilters from "@/components/modules/tickets/AdminTicketFilters";
import { Suspense } from "react";
import PageSkeleton from "@/components/skeletons/PageSkeletons";
import { connection } from "next/server";
import ErrorPage from "@/components/templates/ErrorPage";
import { e2p } from "@/utils/replaceNumbers";

const statusLabels: Record<
  string,
  {
    label: string;
    color: string;
  }
> = {
  open: { label: "باز", color: "text-sky-600 dark:bg-sky-700" },
  pending: {
    label: "در انتظار بررسی",
    color: "text-amber-600 dark:bg-amber-700",
  },
  answered: {
    label: "پاسخ داده شده",
    color: "text-green-600 dark:bg-green-700",
  },
  closed: { label: "بسته شده", color: "text-gray-600 dark:bg-gray-700" },
};

interface AdminTicketsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    priority?: string;
    assignedAdminId?: string;
    page?: string;
  }>;
}

export default async function AdminTicketsPage({
  searchParams,
}: AdminTicketsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <AdminTicketsPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminTicketsPageContent({
  searchParams,
}: AdminTicketsPageProps) {
  await connection();

  try {
    const params = await searchParams;
    const [admins, result] = await Promise.all([
      getAdminUsers(),
      getAdminTickets({
        search: params.search,
        status: params.status as
          "open" | "pending" | "answered" | "closed" | undefined,
        priority: params.priority as
          "low" | "normal" | "high" | "urgent" | undefined,
        assignedAdminId: params.assignedAdminId,
        page: Number(params.page) || 1,
      }),
    ]);
    const { tickets, total, totalPages } = result;
    return (
      <div className="space-y-6">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold text-gray-800 dark:text-gray-100">
            <Headphones className="text-sky-600" />
            مدیریت تیکت‌ها
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            رسیدگی به درخواست‌های کاربران
          </p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-800 dark:text-gray-200">
            <TicketIcon size={18} className="text-sky-600" />
            همه تیکت‌ها
            <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-300">
              {e2p(total)}
            </span>
          </h2>
          <AdminTicketFilters admins={admins} />
          <div className="space-y-3">
            {tickets.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-400">
                تیکتی وجود ندارد.
              </p>
            ) : (
              tickets.map((ticket) => (
                <Link
                  key={ticket._id}
                  href={`/panel/tickets/${ticket._id}`}
                  className="block rounded-xl border border-gray-100 p-4 transition hover:border-sky-300 hover:bg-sky-50/50 dark:border-gray-700 dark:hover:bg-gray-700/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-gray-800 dark:text-gray-200">
                        {ticket.subject}
                      </p>
                      <p className="mt-1 font-mono text-xs text-gray-400">
                        {ticket.ticketNumber}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg bg-gray-100 px-3 py-1 text-xs font-bold ${statusLabels[ticket.status].color} dark:text-gray-300`}
                      >
                        {statusLabels[ticket.status].label ?? ticket.status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {ticket.lastMessageBy === "USER"
                          ? "پیام کاربر"
                          : "پاسخ پشتیبانی"}
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 text-sm dark:border-gray-700">
              <a
                href={`?${new URLSearchParams({ ...params, page: String(Math.max(1, (Number(params.page) || 1) - 1)) })}`}
                className={`rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${(Number(params.page) || 1) <= 1 ? "pointer-events-none opacity-40" : ""}`}
              >
                صفحه قبل
              </a>
              <span className="text-gray-400">
                صفحه {Number(params.page) || 1} از {totalPages}
              </span>
              <a
                href={`?${new URLSearchParams({ ...params, page: String(Math.min(totalPages, (Number(params.page) || 1) + 1)) })}`}
                className={`rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${(Number(params.page) || 1) >= totalPages ? "pointer-events-none opacity-40" : ""}`}
              >
                صفحه بعد
              </a>
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    return (
      <ErrorPage
        error={
          (error instanceof Error ? error.message : undefined) ||
          "خطا در دریافت اطلاعات صفحه لیست تیکت ها"
        }
      />
    );
  }
}
