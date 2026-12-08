import { useEffect, useState } from "react";
import { LuSettings, LuWrench } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const DEFAULT_SETTINGS = {
  applicationName: "FoodTracker",
  applicationDescription: "Food management and food waste reduction application.",
  allowMemberRegistration: true,
  allowAdminInviteRegistration: true,
  maintenanceMode: false,
};

const SystemSettings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    axiosInstance.get(API_PATHS.SUPERADMIN.GET_SETTINGS)
      .then((response) => { if (active) setSettings({ ...DEFAULT_SETTINGS, ...response.data?.settings }); })
      .catch((error) => { if (active) toast.error(error.response?.data?.message || "Could not load system settings"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const updateField = (key, value) => setSettings((current) => ({ ...current, [key]: value }));

  const saveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await axiosInstance.put(API_PATHS.SUPERADMIN.UPDATE_SETTINGS, settings);
      setSettings({ ...DEFAULT_SETTINGS, ...response.data?.settings });
      toast.success("System settings saved");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save system settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout activeMenu="System Settings">
      <main className="mx-auto max-w-4xl py-6 md:py-8">
        <section className="card">
          <div className="flex items-center gap-2 text-sm font-medium text-green-700"><LuSettings /> Superadmin</div>
          <h1 className="mt-2 text-xl font-semibold text-gray-900 md:text-2xl">System Settings</h1>
          <p className="mt-1 text-sm text-gray-500">Basic application details and account access controls.</p>
        </section>

        <form onSubmit={saveSettings} className="card mt-5 space-y-6">
          <fieldset disabled={loading || saving} className="space-y-4 disabled:opacity-70">
            <div>
              <label htmlFor="application-name" className="text-xs font-medium text-slate-600">Application name</label>
              <input id="application-name" required maxLength={80} className="form-input" value={settings.applicationName} onChange={(event) => updateField("applicationName", event.target.value)} />
            </div>
            <div>
              <label htmlFor="application-description" className="text-xs font-medium text-slate-600">Application description</label>
              <textarea id="application-description" required maxLength={300} rows={3} className="form-input" value={settings.applicationDescription} onChange={(event) => updateField("applicationDescription", event.target.value)} />
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="font-semibold text-gray-900">Account management</h2>
              <p className="mt-1 text-sm text-gray-500">These settings apply to public signup. Superadmins can still create admins in Manage Admins.</p>
              <div className="mt-4 space-y-3">
                <ToggleRow label="Allow member registration" description="Allow new member accounts through the signup page." checked={settings.allowMemberRegistration} onChange={(value) => updateField("allowMemberRegistration", value)} />
                <ToggleRow label="Allow admin invite registration" description="Allow a valid admin invite token to register an admin account." checked={settings.allowAdminInviteRegistration} onChange={(value) => updateField("allowAdminInviteRegistration", value)} />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900"><LuWrench className="text-gray-500" /> Maintenance mode</h2>
              <p className="mt-1 text-sm text-gray-500">While enabled, admins and members cannot sign in or use protected APIs. Superadmins retain access to turn it off.</p>
              <div className="mt-4"><ToggleRow label="Enable maintenance mode" description="Temporarily restrict the application to superadmins." checked={settings.maintenanceMode} onChange={(value) => updateField("maintenanceMode", value)} /></div>
              {settings.maintenanceMode && <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800">Maintenance mode is on. Save settings to apply it.</p>}
            </div>
          </fieldset>

          <div className="flex justify-end border-t border-gray-100 pt-4">
            <button type="submit" disabled={loading || saving} className="card-btn-fill justify-center sm:w-auto">{loading ? "Loading…" : saving ? "Saving…" : "Save settings"}</button>
          </div>
        </form>
      </main>
    </DashboardLayout>
  );
};

const ToggleRow = ({ label, description, checked, onChange }) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-gray-100 p-4 hover:bg-gray-50">
    <span><span className="block text-sm font-medium text-gray-800">{label}</span><span className="mt-1 block text-xs text-gray-500">{description}</span></span>
    <input type="checkbox" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-green-600" />
  </label>
);

export default SystemSettings;
