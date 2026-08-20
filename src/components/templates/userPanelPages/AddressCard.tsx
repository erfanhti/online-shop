"use client";

import { useTransition } from "react";
import { MapPin, Star, Pencil } from "lucide-react";
import toast from "react-hot-toast";
import { setDefaultAddress } from "@/actions/profileActions";
import { e2p } from "@/utils/replaceNumbers";
import DeleteButton from "@/components/elements/DeleteButton";
import { usePathname, useRouter } from "next/navigation";
import ConfirmModal from "@/components/modules/modals/ConfirmModal";
import type { IAddress } from "@/models/User";

interface AddressCardProps {
  address: IAddress;
  onEdit: () => void;
}

export default function AddressCard({ address, onEdit }: AddressCardProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function deleteAddressHandler(id: string) {
    const params = new URLSearchParams(window.location.search);
    params.set("deleteId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  }

  function handleSetDefault() {
    startTransition(async () => {
      const res = await setDefaultAddress(address._id);
      res.success ? toast.success(res.message) : toast.error(res.message);
    });
  }

  return (
    <div
      className={`rounded-xl border p-4 flex flex-col gap-3 transition ${
        address.isDefault
          ? "border-sky-400 bg-sky-50 dark:bg-sky-950/30 dark:border-sky-700"
          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-sky-600" />
          <span className="font-semibold dark:text-gray-200">
            {address.title}
          </span>
        </div>
        {!address.isDefault && (
          <button
            onClick={handleSetDefault}
            disabled={isPending}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 disabled:opacity-50 cursor-pointer mr-auto"
          >
            <Star className="w-3.5 h-3.5" />
            {isPending ? "در حال تنظیم..." : "تنظیم به‌عنوان پیش‌فرض"}
          </button>
        )}
        {address.isDefault && (
          <span className="flex items-center gap-1 text-xs bg-sky-600 text-white px-2 py-1 rounded-full">
            <Star className="w-3 h-3 fill-white" />
            پیش‌فرض
          </span>
        )}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 leading-6">
        {address.province}، {address.city} - {e2p(address.fullAddress)}
      </p>
      <div className="text-xs text-gray-400 flex gap-4">
        <span>کد پستی: {e2p(address.postalCode)}</span>
        <span>تلفن: {e2p(address.phoneNumber)}</span>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onEdit}
          disabled={isPending}
          className="flex items-center gap-1 text-sm text-sky-600 hover:text-sky-700 disabled:opacity-50 cursor-pointer"
        >
          <Pencil size={20} />
          ویرایش
        </button>
        <DeleteButton
          onClick={() => deleteAddressHandler(address._id)}
          iconSize={20}
        />
      </div>
      {address && <ConfirmModal actionType="address" />}
    </div>
  );
}
