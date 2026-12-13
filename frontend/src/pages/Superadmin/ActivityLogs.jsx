import { useCallback, useEffect, useState } from "react";
import { LuHistory, LuSearch } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const ACTIONS = [
  ["admin.created", "Admin created"],
  ["admin.updated", "Admin updated"],
  ["admin.activated", "Admin activated"],
  ["admin.deactivated", "Admin deactivated"],
  ["admin.deleted", "Admin deleted"],
  ["admin.registered", "Admin registered"],
  ["member.registered", "Member registered"],
  ["member.created", "Member created"],
  ["member.updated", "Member updated"],
  ["member.activated", "Member activated"],
  ["member.deactivated", "Member deactivated"],
  ["member.deleted", "Member removed"],
  ["member.restored", "Member restored"],
  ["task.created", "Task created"],
  ["task.updated", "Task updated"],
  ["task.status.updated", "Task status updated"],
  ["task.deleted", "Task deleted"],
  ["system.settings.updated", "Settings updated"],
];

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [actorRole, setActorRole] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.SUPERADMIN.GET_ACTIVITY_LOGS, {
        params: {
          page,
          limit: 25,
          search: search.trim() || undefined,
          action: action || undefined,
          actorRole: actorRole || undefined,
          from: from || undefined,
          to: to || undefined,
        },
      });
      setLogs(response.data?.activityLogs || []);
      setPagination(response.data?.pagination || { page: 1, pages: 1, total: 0 });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load activity logs");
    } finally {
      setLoading(false);
    }
  }, [page, search, action, actorRole, from, to]);

  useEffect(() => {
    const timeout = setTimeout(loadLogs, 200);
    return () => clearTimeout(timeout);
  }, [loadLogs]);

  const resetFilters = () => {
    setSearch("");
    setAction("");
    setActorRole("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  return (
    <DashboardLayout activeMenu="Activity Logs">
      <main className="mx-auto max-w-7xl py-6 md:py-8">
        <section className="card">
          <div className="flex items-center gap-2 text-sm font-medium text-green-700"><LuHistory /> Superadmin</div>
          <h1 className="mt-2 text-xl font-semibold text-gray-900 md:text-2xl">Activity Logs</h1>
          <p className="mt-1 text-sm text-gray-500">Audit entries for recorded account, task, registration, and system-setting activity.</p>
        </section>

        <section className="card mt-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <label className="relative sm:col-span-2 xl:col-span-2"><LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input aria-label="Search activity logs" className="form-input !mt-0 !pl-10" placeholder="Search actor, action, account" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
            <select aria-label="Filter by action" className="form-input !mt-0" value={action} onChange={(event) => { setAction(event.target.value); setPage(1); }}><option value="">All actions</option>{ACTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
            <select aria-label="Filter by actor role" className="form-input !mt-0" value={actorRole} onChange={(event) => { setActorRole(event.target.value); setPage(1); }}><option value="">All actors</option><option value="superadmin">Superadmin</option><option value="admin">Admin</option><option value="member">Member</option><option value="system">System</option></select>
            <button type="button" className="card-btn justify-center" onClick={resetFilters}>Clear filters</button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:w-96">
            <div><label htmlFor="activity-from" className="text-xs font-medium text-gray-500">From</label><input id="activity-from" type="date" className="form-input !mt-1" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} /></div>
            <div><label htmlFor="activity-to" className="text-xs font-medium text-gray-500">To</label><input id="activity-to" type="date" className="form-input !mt-1" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} /></div>
          </div>
        </section>

        <section className="card mt-5 !p-0">
          {loading ? <p className="p-6 text-center text-sm text-gray-500">Loading activity logs…</p> : logs.length === 0 ? <p className="p-8 text-center text-sm text-gray-500">No activity matches these filters.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Date and time</th><th className="px-5 py-3">Actor</th><th className="px-5 py-3">Action</th><th className="px-5 py-3">Affected item</th><th className="px-5 py-3">Details</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => <tr key={log._id}>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="px-5 py-4"><p className="font-medium text-gray-800">{log.actorName}</p><p className="text-xs capitalize text-gray-500">{log.actorRole}</p></td>
                    <td className="px-5 py-4"><span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">{log.action}</span></td>
                    <td className="px-5 py-4"><p className="text-gray-800">{log.targetName || "—"}</p><p className="text-xs capitalize text-gray-500">{log.targetType}{log.targetEmail ? ` · ${log.targetEmail}` : ""}</p></td>
                    <td className="max-w-sm px-5 py-4 text-xs text-gray-600">{log.summary}</td>
                  </tr>)}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex flex-col gap-2 border-t border-gray-100 px-5 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
            <span>{pagination.total} log entries</span>
            <div className="flex items-center justify-end gap-2"><button className="card-btn !px-3 !py-1.5" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {pagination.page || page} of {Math.max(1, pagination.pages || 1)}</span><button className="card-btn !px-3 !py-1.5" disabled={page >= pagination.pages || loading} onClick={() => setPage((current) => current + 1)}>Next</button></div>
          </div>
        </section>
      </main>
    </DashboardLayout>
  );
};

export default ActivityLogs;
