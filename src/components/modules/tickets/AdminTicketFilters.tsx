"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
}

export default function AdminTicketFilters({
  admins,
}: {
  admins: AdminUser[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(key, value) : params.delete(key);
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }
  function submitSearch() {
    update("search", search.trim());
  }
  function clear() {
    setSearch("");
    router.replace(pathname, { scroll: false });
  }
  return (
    <div className="mb-5 rounded-2xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-700/40">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="flex flex-1 gap-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && submitSearch()}
            placeholder="جست‌وجو با شماره، موضوع یا دسته‌بندی"
            className="w-full outline-none transition-all p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-1 focus:ring-sky-500 dark:bg-gray-700! dark:text-white"
          />
          <button
            onClick={submitSearch}
            className="flex items-center gap-2 rounded-xl bg-sky-700 px-4 text-sm font-bold text-white hover:bg-sky-600 disabled:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
          >
            <Search size={16} />
            جست‌وجو
          </button>
        </div>
        <select
          value={searchParams.get("status") ?? ""}
          onChange={(event) => update("status", event.target.value)}
          className="rounded-xl border border-gray-200 bg-white p-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="">همه وضعیت‌ها</option>
          <option value="open">باز</option>
          <option value="pending">در انتظار بررسی</option>
          <option value="answered">پاسخ داده شده</option>
          <option value="closed">بسته شده</option>
        </select>
        <select
          value={searchParams.get("priority") ?? ""}
          onChange={(event) => update("priority", event.target.value)}
          className="rounded-xl border border-gray-200 bg-white p-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="">همه اولویت‌ها</option>
          <option value="low">کم</option>
          <option value="normal">عادی</option>
          <option value="high">زیاد</option>
          <option value="urgent">فوری</option>
        </select>
        <select
          value={searchParams.get("assignedAdminId") ?? ""}
          onChange={(event) => update("assignedAdminId", event.target.value)}
          className="rounded-xl border border-gray-200 bg-white p-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="">همه مسئولان</option>
          <option value="unassigned">بدون مسئول</option>
          {admins.map((admin) => (
            <option key={admin._id} value={admin._id}>
              {admin.name}
            </option>
          ))}
        </select>
        {(search || searchParams.toString()) && (
          <button
            onClick={clear}
            className="flex items-center justify-center gap-1 rounded-xl border border-red-200 px-3 text-sm text-red-500 hover:border-red-300 hover:text-red-600 dark:border-red-400  dark:hover:border-red-500 dark:text-red-400 dark:hover:text-red-500 cursor-pointer transition"
          >
            <X size={16} />
            پاک کردن فیلترها
          </button>
        )}
      </div>
    </div>
  );
}
