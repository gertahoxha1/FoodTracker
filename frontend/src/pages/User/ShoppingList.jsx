import { useCallback, useEffect, useMemo, useState } from "react";
import { LuCheck, LuChevronLeft, LuChevronRight, LuShoppingCart, LuSparkles, LuTrash2 } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const mondayOfWeek = (date) => {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
};
const displayWeek = (date) => {
  const end = new Date(date);
  end.setDate(end.getDate() + 6);
  const from = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const to = end.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return `${from} – ${to}`;
};

const ShoppingList = () => {
  const [weekStart, setWeekStart] = useState(() => mondayOfWeek(new Date()));
  const [items, setItems] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [plannedMealCount, setPlannedMealCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ name: "", quantity: "1", unit: "pcs" });
  const [adding, setAdding] = useState(false);

  const weekStartKey = dateKey(weekStart);
  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.SHOPPING_LIST.GET_WEEK, { params: { weekStart: weekStartKey } });
      setItems(response.data?.shoppingItems || []);
      setComparison(response.data?.ingredientComparison || []);
      setPlannedMealCount(response.data?.plannedMealCount || 0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load your shopping list");
    } finally {
      setLoading(false);
    }
  }, [weekStartKey]);

  const refreshComparison = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.SHOPPING_LIST.GET_WEEK, { params: { weekStart: weekStartKey } });
      setComparison(response.data?.ingredientComparison || []);
      setPlannedMealCount(response.data?.plannedMealCount || 0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not refresh ingredient comparison");
    }
  };

  useEffect(() => {
    loadList();
  }, [loadList]);

  const groupedItems = useMemo(() => ({
    toBuy: items.filter((item) => !item.checked),
    checked: items.filter((item) => item.checked),
  }), [items]);

  const addItem = async (event) => {
    event.preventDefault();
    setAdding(true);
    try {
      await axiosInstance.post(API_PATHS.SHOPPING_LIST.ADD_ITEM, {
        ...form,
        quantity: Number(form.quantity),
        weekStart: weekStartKey,
      });
      setForm({ name: "", quantity: "1", unit: "pcs" });
      await loadList();
      toast.success("Item added to your list");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add item");
    } finally {
      setAdding(false);
    }
  };

  const generateList = async () => {
    setGenerating(true);
    try {
      const response = await axiosInstance.post(API_PATHS.SHOPPING_LIST.GENERATE, { weekStart: weekStartKey });
      setItems(response.data?.shoppingItems || []);
      setComparison(response.data?.ingredientComparison || []);
      setPlannedMealCount(response.data?.plannedMealCount || 0);
      toast.success(response.data?.message || "Shopping list generated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not generate shopping list");
    } finally {
      setGenerating(false);
    }
  };

  const toggleChecked = async (item) => {
    const checked = !item.checked;
    setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, checked } : entry));
    try {
      await axiosInstance.put(API_PATHS.SHOPPING_LIST.UPDATE_ITEM(item._id), { checked });
      await refreshComparison();
    } catch (error) {
      setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, checked: item.checked } : entry));
      toast.error(error.response?.data?.message || "Could not update item");
    }
  };

  const removeItem = async (item) => {
    try {
      await axiosInstance.delete(API_PATHS.SHOPPING_LIST.DELETE_ITEM(item._id));
      setItems((current) => current.filter((entry) => entry._id !== item._id));
      if (item.checked) await refreshComparison();
      toast.success("Item removed");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove item");
    }
  };

  const moveWeek = (amount) => setWeekStart((current) => new Date(current.getFullYear(), current.getMonth(), current.getDate() + amount * 7));

  return (
    <DashboardLayout activeMenu="Shopping List">
      <main className="mx-auto max-w-7xl px-2 py-6 md:py-8">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 md:text-2xl">Shopping List</h1>
              <p className="mt-1 text-sm text-gray-500">Add items yourself or build a list from this week’s meals.</p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-lg border border-gray-200 p-1 sm:self-auto">
              <button aria-label="Previous week" onClick={() => moveWeek(-1)} className="rounded-md p-2 text-gray-600 hover:bg-gray-100"><LuChevronLeft /></button>
              <span className="min-w-36 text-center text-sm font-medium text-gray-800">{displayWeek(weekStart)}</span>
              <button aria-label="Next week" onClick={() => moveWeek(1)} className="rounded-md p-2 text-gray-600 hover:bg-gray-100"><LuChevronRight /></button>
              <button onClick={() => setWeekStart(mondayOfWeek(new Date()))} className="ml-1 rounded-xl bg-green-50 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-100">This week</button>
            </div>
          </div>

          <form onSubmit={addItem} className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_7rem_7rem_auto]">
            <input required maxLength={120} aria-label="Product name" className="form-input !mt-0" placeholder="Add a product" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            <input required min="0.01" step="any" type="number" aria-label="Quantity" className="form-input !mt-0" value={form.quantity} onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))} />
            <input required maxLength={20} aria-label="Unit" className="form-input !mt-0" placeholder="Unit" value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} />
            <button disabled={adding} type="submit" className="card-btn-fill justify-center sm:w-auto">{adding ? "Adding…" : "Add item"}</button>
          </form>
        </section>

        <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
          <div className="card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2"><LuShoppingCart className="text-primary" /><h2 className="font-semibold text-gray-900">Items to buy</h2></div>
              <button disabled={generating || plannedMealCount === 0} onClick={generateList} className="card-btn-fill justify-center sm:w-auto"><LuSparkles /> {generating ? "Generating…" : "Generate from meal plan"}</button>
            </div>
            {plannedMealCount === 0 && <p className="mt-3 text-xs text-gray-500">Plan some meals for this week to generate a list from their recipes.</p>}
            {loading ? <p className="mt-5 text-sm text-gray-500">Loading list…</p> : groupedItems.toBuy.length === 0 ? (
              <div className="py-9 text-center"><LuCheck className="mx-auto text-2xl text-emerald-500" /><p className="mt-2 text-sm text-gray-500">Your list is clear for this week.</p></div>
            ) : (
              <ul className="mt-4 divide-y divide-gray-100">
                {groupedItems.toBuy.map((item) => (
                  <li key={item._id} className="flex items-center gap-3 py-3">
                    <button aria-label={`Mark ${item.name} as bought`} onClick={() => toggleChecked(item)} className="h-5 w-5 shrink-0 rounded border border-gray-300 text-transparent hover:border-primary"><LuCheck /></button>
                    <div className="min-w-0 grow"><p className="truncate text-sm font-medium text-gray-800">{item.name}</p><p className="text-xs text-gray-500">{item.quantity} {item.unit}{item.source === "meal-plan" ? " · From meal plan" : ""}</p></div>
                    <button aria-label={`Remove ${item.name}`} onClick={() => removeItem(item)} className="rounded p-2 text-gray-400 hover:bg-rose-50 hover:text-rose-600"><LuTrash2 /></button>
                  </li>
                ))}
              </ul>
            )}
            {groupedItems.checked.length > 0 && <div className="mt-4 border-t border-gray-100 pt-4"><h3 className="text-xs font-medium uppercase tracking-wide text-gray-400">Bought</h3><ul className="mt-2 divide-y divide-gray-100">{groupedItems.checked.map((item) => <li key={item._id} className="flex items-center gap-3 py-3"><button aria-label={`Unmark ${item.name}`} onClick={() => toggleChecked(item)} className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-emerald-500 bg-emerald-500 text-white"><LuCheck className="text-xs" /></button><div className="min-w-0 grow"><p className="truncate text-sm text-gray-400 line-through">{item.name}</p><p className="text-xs text-gray-400">{item.quantity} {item.unit}</p></div><button aria-label={`Remove ${item.name}`} onClick={() => removeItem(item)} className="rounded p-2 text-gray-400 hover:text-rose-600"><LuTrash2 /></button></li>)}</ul></div>}
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-900">Ingredients for planned meals</h2>
            <p className="mt-1 text-xs text-gray-500">Available inventory is subtracted using matching product names and units.</p>
            {loading ? <p className="mt-5 text-sm text-gray-500">Comparing inventory…</p> : comparison.length === 0 ? (
              <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-gray-500">No recipe ingredients to compare yet. Add recipes to planned meals, then generate the list.</p>
            ) : (
              <ul className="mt-4 divide-y divide-gray-100">
                {comparison.map((item) => (
                  <li key={`${item.name}-${item.unit}`} className="py-3">
                    <div className="flex items-start justify-between gap-3"><p className="text-sm font-medium text-gray-800">{item.name}</p><span className={`shrink-0 rounded-full px-2 py-1 text-xs ${item.covered ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{item.covered ? (item.boughtQuantity > 0 ? "Covered" : "In stock") : `Need ${item.neededQuantity} ${item.unit}`}</span></div>
                    <p className="mt-1 text-xs text-gray-500">Need {item.requiredQuantity} {item.unit} · Inventory {item.availableQuantity} {item.unit}{item.boughtQuantity > 0 ? ` · Bought ${item.boughtQuantity} ${item.unit}` : ""}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </DashboardLayout>
  );
};

export default ShoppingList;
