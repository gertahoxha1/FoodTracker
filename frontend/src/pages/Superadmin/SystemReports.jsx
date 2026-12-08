import { useEffect, useState } from "react";
import { LuChartNoAxesColumn, LuPackage, LuUsers } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import InfoCard from "../../components/cards/InfoCard";
import { RegistrationTrendChart, UserDistributionChart, WasteBreakdownChart } from "../../components/charts/SuperadminCharts";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const SystemReports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axiosInstance.get(API_PATHS.SUPERADMIN.GET_REPORTS)
      .then((response) => { if (active) setReport(response.data); })
      .catch((error) => { if (active) toast.error(error.response?.data?.message || "Could not load system reports"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const stats = report?.statistics || {};
  const cards = [
    ["Total registered users", stats.totalUsers, LuUsers],
    ["Admins", stats.totalAdmins, LuUsers],
    ["Members", stats.totalMembers, LuUsers],
    ["Food inventory items", stats.totalFoodItems, LuPackage],
    ["Recipes", stats.totalRecipes, LuChartNoAxesColumn],
    ["Food waste records", stats.totalWasteRecords, LuPackage],
  ];

  return (
    <DashboardLayout activeMenu="System Reports">
      <main className="mx-auto max-w-7xl py-6 md:py-8">
        <section className="card">
          <div className="flex items-center gap-2 text-sm font-medium text-green-700"><LuChartNoAxesColumn /> System reports</div>
          <h1 className="mt-2 text-xl font-semibold text-gray-900 md:text-2xl">Application statistics</h1>
          <p className="mt-1 text-sm text-gray-500">Live counts and trends calculated from FoodTracker records in MongoDB.</p>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {cards.map(([label, value, Icon], index) => <div key={label} className="card !p-4">
            <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${index === 5 ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"}`}><Icon /></span>
            <InfoCard label={label} value={loading ? "—" : value ?? 0} color={index === 5 ? "bg-amber-500" : "bg-primary"} />
          </div>)}
        </section>

        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="card min-w-0"><h2 className="font-semibold text-gray-900">User registrations by month</h2><p className="mt-1 text-xs text-gray-500">New member, admin, and superadmin accounts during the last 6 months.</p>{loading ? <p className="py-20 text-center text-sm text-gray-500">Loading report…</p> : <RegistrationTrendChart data={report?.registrationStats || []} />}</div>
          <div className="card min-w-0"><h2 className="font-semibold text-gray-900">Registered users by role</h2><p className="mt-1 text-xs text-gray-500">Role counts from current user accounts.</p>{loading ? <p className="py-20 text-center text-sm text-gray-500">Loading report…</p> : <UserDistributionChart data={report?.roleDistribution || []} />}</div>
          <div className="card min-w-0"><h2 className="font-semibold text-gray-900">Food waste by reason</h2><p className="mt-1 text-xs text-gray-500">Number of recorded waste events for each reason.</p>{loading ? <p className="py-20 text-center text-sm text-gray-500">Loading report…</p> : <WasteBreakdownChart data={report?.waste?.byReason || []} nameKey="reason" />}</div>
          <div className="card min-w-0"><h2 className="font-semibold text-gray-900">Food waste by category</h2><p className="mt-1 text-xs text-gray-500">Number of recorded waste events by food category.</p>{loading ? <p className="py-20 text-center text-sm text-gray-500">Loading report…</p> : <WasteBreakdownChart data={report?.waste?.byCategory || []} nameKey="category" />}</div>
        </section>

        <section className="card mt-5">
          <h2 className="font-semibold text-gray-900">Discarded quantity by unit</h2>
          <p className="mt-1 text-xs text-gray-500">Quantities stay grouped by unit so unlike measurements aren’t combined.</p>
          {loading ? <p className="mt-4 text-sm text-gray-500">Loading quantities…</p> : (report?.waste?.quantityByUnit || []).length === 0 ? <p className="mt-4 text-sm text-gray-500">No food waste has been recorded.</p> : (
            <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Unit</th><th className="px-4 py-3">Quantity discarded</th><th className="px-4 py-3">Records</th></tr></thead><tbody className="divide-y divide-gray-100">{report.waste.quantityByUnit.map((item) => <tr key={item.unitKey}><td className="px-4 py-3 font-medium text-gray-800">{item.unit}</td><td className="px-4 py-3 text-gray-600">{Number(item.quantity.toFixed(3))}</td><td className="px-4 py-3 text-gray-600">{item.records}</td></tr>)}</tbody></table></div>
          )}
        </section>
      </main>
    </DashboardLayout>
  );
};

export default SystemReports;
