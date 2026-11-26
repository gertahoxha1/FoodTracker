import { useCallback, useEffect, useState } from "react";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import InfoCard from "../../components/cards/InfoCard";
import CustomPieChart from "../../components/charts/CustomPieChart";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const CATEGORIES = ["Produce", "Dairy", "Meat", "Seafood", "Meat & Seafood", "Bakery", "Pantry", "Frozen", "Beverages", "Other"];
const REASONS = ["Expired", "Spoiled", "Over-prepared", "Bought too much", "Other"];
const COLORS = ["#8D51FF", "#00B8DB", "#7BCE00", "#F59E0B", "#F43F5E", "#6366F1", "#14B8A6", "#EC4899", "#64748B", "#A3A3A3"];

const localDateString = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const EMPTY_FORM = {
  foodItemId: "",
  productName: "",
  category: "Produce",
  quantity: "",
  unit: "pcs",
  reason: "Expired",
  discardedAt: localDateString(),
  notes: "",
};

const FoodWaste = () => {
  const [period, setPeriod] = useState("month");
  const [records, setRecords] = useState([]);
  const [statistics, setStatistics] = useState({ totalRecords: 0, reasonBreakdown: [], categoryBreakdown: [], quantityByUnit: [] });
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.FOOD_WASTE.GET_RECORDS, { params: { period } });
      setRecords(response.data?.records || []);
      setStatistics(response.data?.statistics || { totalRecords: 0, reasonBreakdown: [], categoryBreakdown: [], quantityByUnit: [] });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load food waste records");
    } finally {
      setLoading(false);
    }
  }, [period]);

  const loadInventory = useCallback(async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.FOOD_ITEMS.GET_ALL);
      setInventory(response.data?.foodItems || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load inventory items");
    }
  }, []);

  useEffect(() => { loadRecords(); }, [loadRecords]);
  useEffect(() => { loadInventory(); }, [loadInventory]);

  const changeField = (event) => {
    const { name, value } = event.target;
    if (name === "foodItemId") {
      const selected = inventory.find((item) => item._id === value);
      setForm((current) => selected ? {
        ...current,
        foodItemId: value,
        productName: selected.name,
        category: selected.category,
        quantity: String(selected.quantity),
        unit: selected.unit,
      } : { ...current, foodItemId: "" });
      return;
    }
    setForm((current) => ({ ...current, [name]: value }));
  };

  const openForm = () => {
    setForm({ ...EMPTY_FORM, discardedAt: localDateString() });
    setFormOpen(true);
  };

  const recordWaste = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      foodItemId: form.foodItemId || undefined,
      quantity: Number(form.quantity),
    };
    try {
      await axiosInstance.post(API_PATHS.FOOD_WASTE.CREATE_RECORD, payload);
      setFormOpen(false);
      await Promise.all([loadRecords(), loadInventory()]);
      toast.success("Food waste recorded");
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data?.error || "Could not record food waste");
    } finally {
      setSaving(false);
    }
  };

  const reasonChart = statistics.reasonBreakdown.map((item) => ({ status: item.reason, count: item.count }));
  const quantitySummary = statistics.quantityByUnit.map((item) => `${item.quantity} ${item.unit}`).join(" · ") || "—";
  const commonReason = statistics.reasonBreakdown[0]?.reason || "—";
  const selectedInventoryItem = inventory.find((item) => item._id === form.foodItemId);

  return (
    <DashboardLayout activeMenu="Food Waste">
      <main className="mx-auto max-w-6xl py-5 md:py-7">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 md:text-2xl">Food Waste</h1>
              <p className="mt-1 text-sm text-gray-500">Record discarded food and learn why it goes to waste.</p>
            </div>
            <button onClick={openForm} className="card-btn-fill justify-center sm:w-auto"><LuPlus /> Record food waste</button>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">Waste summary</p>
            <select aria-label="Statistics period" className="form-input !mt-0 sm:w-48" value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option value="week">Last 7 days</option>
              <option value="month">This month</option>
              <option value="all">All time</option>
            </select>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4"><InfoCard label="Waste records" value={statistics.totalRecords} color="bg-primary" /></div>
            <div className="rounded-xl bg-amber-50 p-4"><InfoCard label="Most common reason" value={commonReason} color="bg-amber-500" /></div>
            <div className="rounded-xl bg-rose-50 p-4"><InfoCard label="Discarded quantity" value={quantitySummary} color="bg-rose-500" /></div>
          </div>
        </section>

        <section className="my-5">
          <div className="card">
            <h2 className="font-medium text-gray-900">Waste by reason</h2>
            {reasonChart.length ? <CustomPieChart data={reasonChart} colors={COLORS} /> : <p className="py-12 text-center text-sm text-gray-500">No waste records for this period yet.</p>}
          </div>
        </section>

        <section className="card mb-6">
          <h2 className="font-medium text-gray-900">Waste history</h2>
          {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading records…</p> : records.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No food waste recorded for this period.</p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100">
              {records.map((record) => (
                <li key={record._id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">{record.productName}<span className="ml-2 font-normal text-gray-500">{record.quantity} {record.unit}</span></p>
                    <p className="mt-1 text-xs text-gray-500">{record.category} · {record.reason}{record.notes ? ` · ${record.notes}` : ""}</p>
                  </div>
                  <time className="shrink-0 text-xs text-gray-400">{new Date(`${String(record.discardedAt).slice(0, 10)}T00:00:00`).toLocaleDateString()}</time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title="Record discarded food">
        <form onSubmit={recordWaste} className="space-y-3">
          <div>
            <label htmlFor="waste-inventory-item" className="text-xs font-medium text-slate-600">Choose an inventory item (optional)</label>
            <select id="waste-inventory-item" name="foodItemId" className="form-input" value={form.foodItemId} onChange={changeField}>
              <option value="">Other food (not in inventory)</option>
              {inventory.map((item) => <option key={item._id} value={item._id}>{item.name} — {item.quantity} {item.unit}</option>)}
            </select>
            {selectedInventoryItem && <p className="mt-1 text-xs text-amber-700">Recording this will reduce its inventory quantity.</p>}
          </div>

          {!form.foodItemId && <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label htmlFor="waste-product-name" className="text-xs font-medium text-slate-600">Food name</label><input id="waste-product-name" name="productName" required maxLength={120} className="form-input" value={form.productName} onChange={changeField} placeholder="e.g. Leftover soup" /></div>
            <div><label htmlFor="waste-category" className="text-xs font-medium text-slate-600">Category</label><select id="waste-category" name="category" className="form-input" value={form.category} onChange={changeField}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
          </div>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label htmlFor="waste-quantity" className="text-xs font-medium text-slate-600">Quantity</label><input id="waste-quantity" name="quantity" required type="number" min="0.01" max={selectedInventoryItem?.quantity || undefined} step="any" className="form-input" value={form.quantity} onChange={changeField} /></div>
            {!form.foodItemId && <div><label htmlFor="waste-unit" className="text-xs font-medium text-slate-600">Unit</label><input id="waste-unit" name="unit" required maxLength={20} className="form-input" value={form.unit} onChange={changeField} placeholder="g, kg, pcs…" /></div>}
            <div><label htmlFor="waste-reason" className="text-xs font-medium text-slate-600">Reason</label><select id="waste-reason" name="reason" className="form-input" value={form.reason} onChange={changeField}>{REASONS.map((reason) => <option key={reason}>{reason}</option>)}</select></div>
            <div><label htmlFor="waste-date" className="text-xs font-medium text-slate-600">Discarded on</label><input id="waste-date" name="discardedAt" required type="date" className="form-input" value={form.discardedAt} onChange={changeField} /></div>
          </div>
          <div><label htmlFor="waste-notes" className="text-xs font-medium text-slate-600">Notes (optional)</label><textarea id="waste-notes" name="notes" maxLength={300} rows={2} className="form-input" value={form.notes} onChange={changeField} placeholder="Add a short note" /></div>
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3"><button type="button" className="card-btn" onClick={() => setFormOpen(false)}>Cancel</button><button type="submit" disabled={saving} className="card-btn-fill justify-center sm:w-auto">{saving ? "Saving…" : "Save record"}</button></div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default FoodWaste;
