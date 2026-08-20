import { e2p } from "@/utils/replaceNumbers";
import type { IProduct } from "@/models/Product";

interface ProductSpecsTableProps {
  specs: IProduct["specs"];
  brand: IProduct["brand"];
  category: {
    _id: string;
    name: string;
  };
  sku: IProduct["sku"];
}

export default function ProductSpecsTable({
  specs,
  brand,
  category,
  sku,
}: ProductSpecsTableProps) {
  const systemSpecs = [
    { key: "دسته‌بندی", value: category.name || "-" },
    { key: "برند", value: brand || "-" },
    {
      key: "کد کالا (SKU)",
      value: sku ? `SKU-${String(sku).padStart(5, "0")}` : "-",
    },

    { key: "مهلت بازگشت", value: "۷ روز" },
  ];

  const allSpecs = [
    ...systemSpecs,
    ...(specs || []).map((s) => ({ key: s.key, value: s.value })),
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm">
        <tbody>
          {allSpecs.map((spec, i) => (
            <tr
              key={i}
              className={`flex ${
                i % 2 === 0
                  ? "bg-gray-50 dark:bg-gray-800/50"
                  : "bg-white dark:bg-gray-800"
              }`}
            >
              <td className="w-2/5 px-4 py-3 font-semibold text-gray-500 dark:text-gray-400 border-l border-gray-200 dark:border-gray-700">
                {spec.key}
              </td>
              <td className="flex-1 px-4 py-3 text-gray-800 dark:text-gray-200 font-medium">
                {e2p(spec.value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
