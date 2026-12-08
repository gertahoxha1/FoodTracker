import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowRight, LuShield, LuUsers } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { RegistrationTrendChart, UserDistributionChart } from "../../components/charts/SuperadminCharts";
import { UserContext } from "../../context/userContext";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const dateTime = (value) => value ? new Date(value).toLocaleString() : "—";

const SuperadminDashboard = () => {
  const { user } = useContext(UserContext);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axiosInstance.get(API_PATHS.SUPERADMIN.GET_OVERVIEW)
      .then((response) => { if (active) setOverview(response.data); })
      .catch((error) => { if (active) toast.error(error.response?.data?.message || "Could not load Superadmin dashboard"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const stats = overview?.statistics || {};
  const cards = [
    ["Total admins", stats.totalAdmins],
    ["Total members", stats.totalMembers],
    ["Active admins", stats.activeAdmins],
    ["Inactive admins", stats.inactiveAdmins],
    ["Total food items", stats.totalFoodItems],
    ["Total recipes", stats.totalRecipes],
  ];

  return (
    <DashboardLayout activeMenu="Dashboard">
      <main className="mx-auto max-w-7xl py-6 md:py-8">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-green-700"><LuShield /> Superadmin</div>
              <h1 className="mt-2 text-xl font-semibold text-gray-900 md:text-2xl">Welcome, {user?.name}</h1>
              <p className="mt-1 text-sm text-gray-500">Application overview from the current FoodTracker database.</p>
            </div>
            <Link to="/superadmin/admins" className="card-btn-fill justify-center sm:w-auto">Manage Admins <LuArrowRight /></Link>
          </div>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {cards.map(([label, value], index) => (
            <div key={label} className="card !p-4">
              <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${index === 3 ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"}`}>
                {index < 2 ? <LuUsers /> : <LuShield />}
              </div>
              <p className="text-2xl font-semibold text-gray-900">{loading ? "—" : value ?? 0}</p>
              <p className="mt-1 text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="card min-w-0">
            <h2 className="font-semibold text-gray-900">User registrations · last 6 months</h2>
            <p className="mt-1 text-xs text-gray-500">Monthly accounts created, grouped by role.</p>
            {loading ? <p className="py-20 text-center text-sm text-gray-500">Loading statistics…</p> : <RegistrationTrendChart data={overview?.registrationStats || []} />}
          </div>
          <div className="card min-w-0">
            <h2 className="font-semibold text-gray-900">User accounts by role</h2>
            <p className="mt-1 text-xs text-gray-500">Counts are calculated from registered database accounts.</p>
            {loading ? <p className="py-20 text-center text-sm text-gray-500">Loading statistics…</p> : <UserDistributionChart data={overview?.roleDistribution || []} />}
          </div>
        </section>

        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
          <RecentUsers title="Recently registered admins" rows={overview?.recentAdmins || []} isAdmin loading={loading} />
          <RecentUsers title="Recently registered members" rows={overview?.recentMembers || []} loading={loading} />
        </section>

        <section className="card mt-5">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-semibold text-gray-900">Recent administrative activity</h2><p className="mt-1 text-xs text-gray-500">Latest recorded account, task, and settings actions.</p></div>
            <Link to="/superadmin/activity-logs" className="card-btn">View logs <LuArrowRight /></Link>
          </div>
          {loading ? <p className="mt-4 text-sm text-gray-500">Loading activity…</p> : (overview?.recentActivity || []).length === 0 ? (
            <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">No activity has been recorded yet.</p>
          ) : <div className="mt-3 divide-y divide-gray-100">
            {overview.recentActivity.map((entry) => <div key={entry._id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="text-sm font-medium text-gray-800">{entry.summary}</p><p className="text-xs text-gray-500">{entry.actorName} · {entry.actorRole}</p></div>
              <time className="text-xs text-gray-400">{dateTime(entry.createdAt)}</time>
            </div>)}
          </div>}
        </section>
      </main>
    </DashboardLayout>
  );
};

const RecentUsers = ({ title, rows, isAdmin = false, loading }) => (
  <section className="card min-w-0">
    <h2 className="font-semibold text-gray-900">{title}</h2>
    {loading ? <p className="mt-4 text-sm text-gray-500">Loading registrations…</p> : rows.length === 0 ? (
      <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">No accounts to show.</p>
    ) : <div className="mt-3 divide-y divide-gray-100">
      {rows.map((row) => <div key={row._id} className="flex items-center justify-between gap-3 py-3">
        <div className="min-w-0"><p className="truncate text-sm font-medium text-gray-800">{row.name}</p><p className="truncate text-xs text-gray-500">{row.email}</p></div>
        <div className="shrink-0 text-right"><p className="text-xs text-gray-500">{dateTime(row.createdAt)}</p>{isAdmin && <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] ${row.isActive === false ? "bg-gray-100 text-gray-600" : "bg-green-50 text-green-700"}`}>{row.isActive === false ? "Inactive" : "Active"}</span>}</div>
      </div>)}
    </div>}
  </section>
);

export default SuperadminDashboard;
