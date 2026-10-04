import Link from "next/link";
import { Headphones, Plus, Ticket as TicketIcon } from "lucide-react";
import { getUserTickets } from "@/actions/ticketActions";
import TicketCreateForm from "@/components/modules/tickets/TicketCreateForm";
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

export default async function UserTicketsPage() {
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <UserTicketsPageContent />
    </Suspense>
  );
}

async function UserTicketsPageContent() {
  await connection();

  try {
    const tickets = await getUserTickets();
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold text-gray-800 dark:text-gray-100">
              <Headphones className="text-sky-600" />
              تیکت‌های پشتیبانی
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              پیگیری درخواست‌ها و ارتباط با پشتیبانی
            </p>
          </div>
          <Link
            href="#new"
            className="flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-sky-600"
          >
            تیکت جدید
            <Plus size={17} />
          </Link>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-800 dark:text-gray-200">
            <TicketIcon size={18} className="text-sky-600" />
            تیکت‌های من
            <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-300">
              {e2p(tickets.length)}
            </span>
          </h2>
          <div className="space-y-3">
            {tickets.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-400">
                هنوز تیکتی ثبت نکرده‌اید.
              </p>
            ) : (
              tickets.map((ticket) => (
                <Link
                  key={ticket._id}
                  href={`/dashboard/tickets/${ticket._id}`}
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
                    <span
                      className={`rounded-lg bg-gray-100 px-3 py-1 text-xs font-bold ${statusLabels[ticket.status].color} dark:text-gray-300`}
                    >
                      {statusLabels[ticket.status].label ?? ticket.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
        <div id="new">
          <TicketCreateForm />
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
