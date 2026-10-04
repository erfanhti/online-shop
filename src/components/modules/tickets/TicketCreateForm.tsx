"use client";

import { createTicket } from "@/actions/ticketActions";
import { Loader2, MessageSquarePlus } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TicketCreateForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(formData: FormData) {
    setPending(true);
    setMessage("");
    const result = await createTicket({
      subject: String(formData.get("subject") || ""),
      category: String(formData.get("category") || ""),
      priority: String(formData.get("priority") || "normal") as
        "low" | "normal" | "high" | "urgent",
      body: String(formData.get("body") || ""),
    });
    setPending(false);
    setMessage(result.message);
    if (result.success && result.ticketId)
      router.push(`/dashboard/tickets/${result.ticketId}`);
  }

  const inputClass =
    "w-full outline-none transition-all p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-1 focus:ring-sky-500 dark:bg-gray-700! dark:text-white";
  return (
    <form
      action={submit}
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md dark:border-gray-700 dark:bg-gray-800"
    >
      <div className="border-b border-gray-100 px-6 py-5 dark:border-gray-700">
        <h2 className="flex items-center gap-3 font-bold text-gray-800 dark:text-gray-200">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
            <MessageSquarePlus size={20} />
          </span>
          ثبت تیکت جدید
        </h2>
        <p className="mt-2 text-sm text-gray-400">
          موضوع و توضیحات درخواست خود را برای پشتیبانی ارسال کنید.
        </p>
      </div>
      <div className="space-y-5 p-6">
        <div>
          <label
            htmlFor="ticket-subject"
            className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300"
          >
            موضوع تیکت
          </label>
          <input
            id="ticket-subject"
            name="subject"
            required
            maxLength={160}
            placeholder="مثلاً مشکل در پرداخت سفارش"
            className={inputClass}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="ticket-category"
              className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300"
            >
              دسته‌بندی
            </label>
            <input
              id="ticket-category"
              name="category"
              required
              maxLength={80}
              placeholder="پرداخت، ارسال، محصول..."
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="ticket-priority"
              className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300"
            >
              اولویت
            </label>
            <select
              id="ticket-priority"
              name="priority"
              defaultValue="normal"
              className={inputClass}
            >
              <option value="low">کم</option>
              <option value="normal">عادی</option>
              <option value="high">زیاد</option>
              <option value="urgent">فوری</option>
            </select>
          </div>
        </div>
        <div>
          <label
            htmlFor="ticket-body"
            className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300"
          >
            توضیحات
          </label>
          <textarea
            id="ticket-body"
            name="body"
            required
            maxLength={5000}
            rows={6}
            placeholder="جزئیات درخواست خود را بنویسید..."
            className={`${inputClass} resize-y`}
          />
        </div>
        {message && (
          <p className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
            {message}
          </p>
        )}
        <button
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3.5 font-bold text-white shadow-lg hover:bg-sky-600 disabled:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
        >
          {pending ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              در حال ثبت...
            </>
          ) : (
            "ثبت تیکت"
          )}
        </button>
      </div>
    </form>
  );
}
