//@ts-nocheck

import CategoryPieChart from "@/components/charts/CategoryChart";
import { e2p } from "@/utils/replaceNumbers";
import { Boxes, FolderTree, ShieldCheck, Users } from "lucide-react";

const DashboardPage = ({ categoryData, totalUsers, totalAdmins }) => {
  const totalProducts = categoryData.reduce((acc, curr) => acc + curr.value, 0);
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="کل محصولات"
          value={e2p(totalProducts)}
          icon={<Boxes size={24} className="text-blue-600" />}
          bgColor="bg-blue-50"
        />
        <StatCard
          title="دسته‌بندی‌ها"
          value={e2p(categoryData.length)}
          icon={<FolderTree size={24} className="text-green-600" />}
          bgColor="bg-green-50"
        />
        <StatCard
          title="تعداد کل کاربران"
          value={e2p(totalUsers)}
          icon={<Users size={24} className="text-purple-600" />}
          bgColor="bg-purple-50"
        />
        <StatCard
          title="تعداد ادمین ها"
          value={e2p(totalAdmins)}
          icon={<ShieldCheck size={24} className="text-orange-600" />}
          bgColor="bg-orange-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800 flex items-center justify-center text-gray-400">
          نمودار روند زمانی (در مراحل بعد اضافه می‌کنیم)
        </div>

        <div className="lg:col-span-1">
          <CategoryPieChart data={categoryData} />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, bgColor }) => (
  <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-md border border-gray-100 dark:border-gray-800 flex items-center gap-4">
    <div className={`p-3 rounded-xl ${bgColor} dark:bg-gray-700`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-300 font-medium">
        {title}
      </p>
      <h4 className="text-xl font-bold text-gray-800 dark:text-gray-300">
        {value}
      </h4>
    </div>
  </div>
);

export default DashboardPage;
