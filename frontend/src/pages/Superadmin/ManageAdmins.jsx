import { useCallback, useEffect, useState } from "react";
import { LuPencil, LuPlus, LuSearch, LuShield, LuTrash2, LuUsers } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import ProfilePictureField from "../../components/inputs/ProfilePictureField";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const EMPTY_FORM = { name: "", email: "", password: "", profileImageUrl: "" };

const ManageAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.SUPERADMIN.GET_ADMINS, {
        params: { search: search.trim() || undefined, status: statusFilter === "all" ? undefined : statusFilter },
      });
      setAdmins(response.data?.admins || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load admin accounts");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timeout = setTimeout(loadAdmins, 200);
    return () => clearTimeout(timeout);
  }, [loadAdmins]);

  const openCreate = () => {
    setEditingAdmin(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };

  const openEdit = (admin) => {
    setEditingAdmin(admin);
    setForm({ name: admin.name, email: admin.email, password: "", profileImageUrl: admin.profileImageUrl || "" });
    setModalOpen(true);
  };

  const saveAdmin = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = { name: form.name.trim(), email: form.email.trim(), profileImageUrl: form.profileImageUrl || null };
    if (form.password) payload.password = form.password;
    try {
      if (editingAdmin) {
        await axiosInstance.put(API_PATHS.SUPERADMIN.UPDATE_ADMIN(editingAdmin._id), payload);
        toast.success("Admin account updated");
      } else {
        await axiosInstance.post(API_PATHS.SUPERADMIN.CREATE_ADMIN, payload);
        toast.success("Admin account created");
      }
      setModalOpen(false);
      await loadAdmins();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save admin account");
    } finally {
      setSaving(false);
    }
  };

  const toggleAdminStatus = async (admin) => {
    const nextActive = admin.isActive === false;
    const action = nextActive ? "activate" : "deactivate";
    if (!window.confirm(`Are you sure you want to ${action} ${admin.name}'s account?`)) return;
    try {
      await axiosInstance.put(API_PATHS.SUPERADMIN.UPDATE_ADMIN_STATUS(admin._id), { isActive: nextActive });
      toast.success(nextActive ? "Admin account activated" : "Admin account deactivated");
      await loadAdmins();
    } catch (error) {
      toast.error(error.response?.data?.message || `Could not ${action} admin account`);
    }
  };

  const deleteAdmin = async (admin) => {
    if (!window.confirm(`Delete the admin account for ${admin.name}? This cannot be undone.`)) return;
    try {
      await axiosInstance.delete(API_PATHS.SUPERADMIN.DELETE_ADMIN(admin._id));
      toast.success("Admin account deleted");
      await loadAdmins();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete admin account");
    }
  };

  return (
    <DashboardLayout activeMenu="Manage Admins">
      <main className="mx-auto max-w-7xl py-6 md:py-8">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-green-700"><LuShield /> Superadmin</div>
              <h1 className="mt-2 text-xl font-semibold text-gray-900 md:text-2xl">Manage Admins</h1>
              <p className="mt-1 text-sm text-gray-500">Only administrator accounts are listed here. Member and superadmin accounts are not manageable from this page.</p>
            </div>
            <button onClick={openCreate} className="card-btn-fill justify-center sm:w-auto"><LuPlus /> Add admin</button>
          </div>
        </section>

        <section className="mt-5">
          <div className="card mb-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative grow">
                <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input aria-label="Search admins" className="form-input !mt-0 !pl-10" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
              <select aria-label="Filter admins by status" className="form-input !mt-0 sm:w-48" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          {loading ? <div className="card text-center text-sm text-gray-500">Loading admin accounts…</div> : admins.length === 0 ? (
            <div className="card py-12 text-center">
              <LuUsers className="mx-auto text-3xl text-gray-300" />
              <h2 className="mt-3 font-medium text-gray-800">No admin accounts found</h2>
              <p className="mt-1 text-sm text-gray-500">Add an admin account to grant access to the admin dashboard.</p>
            </div>
          ) : (
            <div className="card overflow-x-auto !p-0">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr><th className="px-5 py-3">Admin</th><th className="px-5 py-3">Registered</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {admins.map((admin) => {
                    const isActive = admin.isActive !== false;
                    return <tr key={admin._id}>
                      <td className="px-5 py-4"><div className="flex items-center gap-3"><img src={admin.profileImageUrl || ""} alt="" className="h-10 w-10 rounded-full bg-gray-100 object-cover" /><div><p className="font-medium text-gray-900">{admin.name}</p><p className="text-xs text-gray-500">{admin.email}</p></div></div></td>
                      <td className="px-5 py-4 text-gray-600">{admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{isActive ? "Active" : "Inactive"}</span></td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={() => openEdit(admin)} className="card-btn"><LuPencil /> Edit</button><button onClick={() => toggleAdminStatus(admin)} className="card-btn">{isActive ? "Deactivate" : "Activate"}</button><button onClick={() => deleteAdmin(admin)} className="card-btn text-rose-600 hover:bg-rose-50 hover:text-rose-700"><LuTrash2 /> Delete</button></div></td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingAdmin ? "Edit admin account" : "Create admin account"}>
        <form onSubmit={saveAdmin} className="space-y-3">
          <ProfilePictureField imageUrl={form.profileImageUrl} disabled={saving} onChange={(profileImageUrl) => setForm((current) => ({ ...current, profileImageUrl }))} />
          <div>
            <label htmlFor="admin-name" className="text-xs font-medium text-slate-600">Name</label>
            <input id="admin-name" required maxLength={120} className="form-input" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          </div>
          <div>
            <label htmlFor="admin-email" className="text-xs font-medium text-slate-600">Email</label>
            <input id="admin-email" required type="email" className="form-input" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
          </div>
          <div>
            <label htmlFor="admin-password" className="text-xs font-medium text-slate-600">{editingAdmin ? "New password (optional)" : "Password"}</label>
            <input id="admin-password" required={!editingAdmin} minLength={8} type="password" autoComplete="new-password" className="form-input" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
            {editingAdmin && <p className="mt-1 text-xs text-gray-500">Leave blank to keep the current password.</p>}
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button type="button" className="card-btn" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="card-btn-fill justify-center sm:w-auto">{saving ? "Saving…" : editingAdmin ? "Save changes" : "Create admin"}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageAdmins;
