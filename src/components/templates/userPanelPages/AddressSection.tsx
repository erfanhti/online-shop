"use client";

import { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import AddressCard from "./AddressCard";
import AddressFormModal from "./AddressFormModal";
import type { IAddress } from "@/models/User";
import Pagination from "@/components/modules/Pagination";

interface AddressSectionProps {
  addresses: IAddress[];
  currentPage: number;
  totalPages: number;
}

interface AddressModalState {
  open: boolean;
  mode: "add" | "edit";
  address: IAddress | null;
}

export default function AddressSection({
  addresses,
  currentPage = 1,
  totalPages = 1,
}: AddressSectionProps) {
  const [modalState, setModalState] = useState<AddressModalState>({
    open: false,
    mode: "add",
    address: null,
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6 lg:col-span-2">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold dark:text-gray-200 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-emerald-600" />
          آدرس‌های من
        </h2>
        <button
          onClick={() =>
            setModalState({ open: true, mode: "add", address: null })
          }
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          افزودن آدرس
        </button>
      </div>

      {addresses?.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          هنوز هیچ آدرسی ثبت نکرده‌اید.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((address) => (
            <AddressCard
              key={address._id}
              address={address}
              onEdit={() =>
                setModalState({ open: true, mode: "edit", address })
              }
            />
          ))}
        </div>
      )}

      {modalState.open && (
        <AddressFormModal
          mode={modalState.mode}
          address={modalState.address}
          onClose={() => setModalState((s) => ({ ...s, open: false }))}
        />
      )}
      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      )}
    </div>
  );
}
