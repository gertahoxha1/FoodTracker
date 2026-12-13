import { useCallback, useEffect, useState } from "react";
import { LuPencil, LuPlus, LuRotateCcw, LuSearch, LuTrash2, LuUserRound, LuUsers } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import ProfilePictureField from "../../components/inputs/ProfilePictureField";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const EMPTY_FORM = { name: "", email: "", password: "", profileImageUrl: "" };

const ManageMembers = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("active");

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.SUPERADMIN.GET_MEMBERS, {
        params: { search: search.trim() || undefined, status: status === "all" ? undefined : status },
      });
      setMembers(response.data?.members || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load member accounts");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timeout = setTimeout(loadMembers, 200);
    return () => clearTimeout(timeout);
  }, [loadMembers]);

  const openCreate = () => {
    setEditingMember(null);
    setForm({ ...EMPTY_FORM });
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditingMember(member);
    setForm({ name: member.name, email: member.email, password: "", profileImageUrl: member.profileImageUrl || "" });
    setModalOpen(true);
  };

  const saveMember = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = { name: form.name.trim(), email: form.email.trim(), profileImageUrl: form.profileImageUrl || null };
    if (form.password) payload.password = form.password;
    try {
      if (editingMember) {
        await axiosInstance.put(API_PATHS.SUPERADMIN.UPDATE_MEMBER(editingMember._id), payload);
        toast.success("Member account updated");
      } else {
        await axiosInstance.post(API_PATHS.SUPERADMIN.CREATE_MEMBER, payload);
        toast.success("Member account created");
      }
      setModalOpen(false);
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save member account");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member) => {
    const nextActive = member.isActive === false;
    const action = nextActive ? "activate" : "deactivate";
    if (!window.confirm(`Are you sure you want to ${action} ${member.name}'s account?`)) return;
    try {
      await axiosInstance.put(API_PATHS.SUPERADMIN.UPDATE_MEMBER_STATUS(member._id), { isActive: nextActive });
      toast.success(nextActive ? "Member activated" : "Member deactivated");
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || `Could not ${action} member`);
    }
  };

  const restoreMember = async (member) => {
    if (!window.confirm(`Restore ${member.name}'s account? Their saved password and FoodTracker data will be retained.`)) return;
    try {
      await axiosInstance.put(API_PATHS.SUPERADMIN.RESTORE_MEMBER(member._id));
      toast.success("Member account restored");
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not restore member account");
    }
  };

  const deleteMember = async (member) => {
    if (!window.confirm(`Remove ${member.name}'s account? It will be retained and can be restored later.`)) return;
    try {
      await axiosInstance.delete(API_PATHS.SUPERADMIN.DELETE_MEMBER(member._id));
      toast.success("Member account removed");
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove member account");
    }
  };

  return (
    <DashboardLayout activeMenu="Manage Members">
      <main className="mx-auto max-w-7xl py-6 md:py-8">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-green-700"><LuUserRound /> Superadmin</div>
              <h1 className="mt-2 text-xl font-semibold text-gray-900 md:text-2xl">Manage Members</h1>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">View member accounts, manage access, and restore removed accounts with their existing data.</p>
            </div>
            <button onClick={openCreate} className="card-btn-fill justify-center sm:w-auto"><LuPlus /> Add member</button>
          </div>
        </section>

        <section className="mt-5">
          <div className="card mb-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative grow">
                <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input aria-label="Search members" className="form-input !mt-0 !pl-10" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
              <select aria-label="Filter members by status" className="form-input !mt-0 sm:w-48" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="deleted">Removed</option>
                <option value="all">All members</option>
              </select>
            </div>
          </div>
          {loading ? <div className="card text-center text-sm text-gray-500">Loading members…</div> : members.length === 0 ? (
            <div className="card py-12 text-center">
              <LuUsers className="mx-auto text-3xl text-gray-300" />
              <h2 className="mt-3 font-medium text-gray-800">No member accounts found</h2>
              <p className="mt-1 text-sm text-gray-500">Try changing the filters or add a member account.</p>
            </div>
          ) : (
            <div className="card overflow-x-auto !p-0">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Member</th><th className="px-5 py-3">Registered</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {members.map((member) => {
                    const isDeleted = member.isDeleted === true;
                    const isActive = member.isActive !== false && !isDeleted;
                    return <tr key={member._id}>
                      <td className="px-5 py-4"><div className="flex items-center gap-3"><img src={member.profileImageUrl || ""} alt="" className="h-10 w-10 rounded-full bg-gray-100 object-cover" /><div><p className="font-medium text-gray-900">{member.name}</p><p className="text-xs text-gray-500">{member.email}</p></div></div></td>
                      <td className="px-5 py-4 text-gray-600">{member.createdAt ? new Date(member.createdAt).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${isDeleted ? "bg-rose-50 text-rose-700" : isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{isDeleted ? "Removed" : isActive ? "Active" : "Inactive"}</span></td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2">
                        {isDeleted ? <button onClick={() => restoreMember(member)} className="card-btn text-green-700"><LuRotateCcw /> Restore</button> : <>
                          <button onClick={() => openEdit(member)} className="card-btn"><LuPencil /> Edit</button>
                          <button onClick={() => toggleStatus(member)} className="card-btn">{isActive ? "Deactivate" : "Activate"}</button>
                          <button onClick={() => deleteMember(member)} className="card-btn text-rose-600 hover:bg-rose-50 hover:text-rose-700"><LuTrash2 /> Remove</button>
                        </>}
                      </div></td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingMember ? "Edit member account" : "Create member account"}>
        <form onSubmit={saveMember} className="space-y-3">
          <ProfilePictureField imageUrl={form.profileImageUrl} disabled={saving} onChange={(profileImageUrl) => setForm((current) => ({ ...current, profileImageUrl }))} />
          <div><label htmlFor="member-name" className="text-xs font-medium text-slate-600">Name</label><input id="member-name" required maxLength={120} className="form-input" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></div>
          <div><label htmlFor="member-email" className="text-xs font-medium text-slate-600">Email</label><input id="member-email" required type="email" className="form-input" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} /></div>
          <div><label htmlFor="member-password" className="text-xs font-medium text-slate-600">{editingMember ? "New password (optional)" : "Password"}</label><input id="member-password" required={!editingMember} minLength={8} type="password" autoComplete="new-password" className="form-input" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />{editingMember && <p className="mt-1 text-xs text-gray-500">Leave blank to keep the current password.</p>}</div>
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3"><button type="button" className="card-btn" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" disabled={saving} className="card-btn-fill justify-center sm:w-auto">{saving ? "Saving…" : editingMember ? "Save changes" : "Create member"}</button></div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageMembers;
