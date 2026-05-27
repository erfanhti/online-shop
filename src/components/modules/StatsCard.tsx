//@ts-nocheck
import {  Boxes, DollarSign, Package, PackageX } from "lucide-react";

function StatsCard({ title, value, icon, name }) {
  return (
    <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-md border-r-4 flex items-center justify-between  border-r-sky-600">
      <div>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">{title}</p>
        <h3 className="text-xl font-bold text-slate-800 dark:text-gray-300">
          {value}
        </h3>
      </div>
      {name === "totalCount" && <Boxes size="1.8rem" color="#0084d1" />}

      {name === "totalStock" && (
        <Package size="1.8rem" color="#00a63e" />
      )}
      {name === "totalValue" && (
        <DollarSign size="1.8rem" color="#e17100" />
      )}
      {name === "outOfStock" && <PackageX size="1.8rem" color="#ec003f" />}
    </div>
  );
}

export default StatsCard;
