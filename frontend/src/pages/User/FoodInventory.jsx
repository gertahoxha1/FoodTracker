import { useCallback, useEffect, useState } from "react";
import { LuPencil, LuPlus, LuSearch, LuTrash2 } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const CATEGORIES = ["Produce", "Dairy", "Meat", "Seafood", "Bakery", "Pantry", "Frozen", "Beverages", "Other"];
const localDateString = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};
const EMPTY_FORM = {
  name: "",
  category: "Produce",
  quantity: "",
  unit: "pcs",
  purchaseDate: localDateString(),
  expirationDate: "",
  storageLocation: "Fridge",
};

const formatDate = (date) => new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const STATUS_STYLES = {
  Fresh: "bg-emerald-50 text-emerald-700",
  "Expiring Soon": "bg-amber-50 text-amber-700",
  Expired: "bg-rose-50 text-rose-700",
};

const FoodInventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.FOOD_ITEMS.GET_ALL);
      setItems(response.data?.foodItems || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load your inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingItem(null);
    setForm({ ...EMPTY_FORM, purchaseDate: localDateString() });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      purchaseDate: item.purchaseDate.slice(0, 10),
      expirationDate: item.expirationDate.slice(0, 10),
      storageLocation: item.storageLocation,
    });
    setModalOpen(true);
  };

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const saveItem = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = { ...form, quantity: Number(form.quantity) };
    try {
      if (editingItem) {
        await axiosInstance.put(API_PATHS.FOOD_ITEMS.UPDATE(editingItem._id), payload);
        toast.success("Food item updated");
      } else {
        await axiosInstance.post(API_PATHS.FOOD_ITEMS.CREATE, payload);
        toast.success("Food item added");
      }
      setModalOpen(false);
      await loadItems();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save food item");
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (item) => {
    if (!window.confirm(`Remove ${item.name} from the shared food inventory?`)) return;
    try {
      await axiosInstance.delete(API_PATHS.FOOD_ITEMS.DELETE(item._id));
      setItems((current) => current.filter((entry) => entry._id !== item._id));
      toast.success("Food item removed");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove food item");
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesQuery = `${item.name} ${item.category} ${item.storageLocation}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchesQuery && (statusFilter === "All" || item.expirationStatus === statusFilter);
  });

  const expiringCount = items.filter((item) => item.expirationStatus === "Expiring Soon").length;
  const expiredCount = items.filter((item) => item.expirationStatus === "Expired").length;

  return (
    <DashboardLayout activeMenu="Food Inventory">
      <main className="mx-auto max-w-6xl py-5 md:py-7">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 md:text-2xl">Food Inventory</h1>
              <p className="mt-1 text-sm text-gray-500">Keep track of what you have and use food before it expires.</p>
            </div>
            <button onClick={openCreate} className="card-btn-fill justify-center sm:w-auto">
              <LuPlus className="text-base" /> Add food
            </button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 md:p-4">
              <p className="text-xs text-gray-500 md:text-sm">Products</p>
              <p className="mt-1 text-xl font-semibold text-gray-900">{items.length}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 md:p-4">
              <p className="text-xs text-amber-700 md:text-sm">Expiring soon</p>
              <p className="mt-1 text-xl font-semibold text-amber-800">{expiringCount}</p>
            </div>
            <div className="rounded-xl bg-rose-50 p-3 md:p-4">
              <p className="text-xs text-rose-700 md:text-sm">Expired</p>
              <p className="mt-1 text-xl font-semibold text-rose-800">{expiredCount}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="relative grow">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="form-input !mt-0 !pl-10"
                aria-label="Search inventory"
                placeholder="Search products, categories, or location"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <select className="form-input !mt-0 sm:w-48" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {["All", "Fresh", "Expiring Soon", "Expired"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
        </section>

        <section className="mt-5">
          {loading ? (
            <div className="card text-center text-sm text-gray-500">Loading inventory…</div>
          ) : filteredItems.length === 0 ? (
            <div className="card py-12 text-center">
              <h2 className="font-medium text-gray-800">{items.length ? "No matching products" : "Your inventory is empty"}</h2>
              <p className="mt-1 text-sm text-gray-500">{items.length ? "Try another search or status filter." : "Add your first food item to start tracking expiration dates."}</p>
              {!items.length && <button onClick={openCreate} className="card-btn-fill mx-auto mt-4 justify-center sm:w-auto"><LuPlus /> Add food</button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => (
                <article key={item._id} className="card flex flex-col !p-4 md:!p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-gray-900">{item.name}</h2>
                      <p className="mt-1 text-sm text-gray-500">{item.category} · {item.quantity} {item.unit}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[item.expirationStatus]}`}>
                      {item.expirationStatus}
                    </span>
                  </div>
                  <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-xs text-gray-400">Expires</dt><dd className="mt-1 text-gray-700">{formatDate(item.expirationDate)}</dd></div>
                    <div><dt className="text-xs text-gray-400">Stored in</dt><dd className="mt-1 text-gray-700">{item.storageLocation}</dd></div>
                    <div><dt className="text-xs text-gray-400">Purchased</dt><dd className="mt-1 text-gray-700">{formatDate(item.purchaseDate)}</dd></div>
                  </dl>
                  <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <button aria-label={`Edit ${item.name}`} onClick={() => openEdit(item)} className="card-btn"><LuPencil /> Edit</button>
                    <button aria-label={`Remove ${item.name}`} onClick={() => removeItem(item)} className="card-btn text-rose-600 hover:bg-rose-50"><LuTrash2 /> Remove</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? "Edit food item" : "Add food item"}>
        <form onSubmit={saveItem} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-600" htmlFor="food-name">Product name</label>
            <input id="food-name" name="name" required maxLength={100} className="form-input" value={form.name} onChange={updateField} placeholder="e.g. Baby spinach" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600" htmlFor="food-category">Category</label>
              <select id="food-category" name="category" className="form-input" value={form.category} onChange={updateField}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600" htmlFor="food-location">Storage location</label>
              <input id="food-location" name="storageLocation" required maxLength={60} className="form-input" value={form.storageLocation} onChange={updateField} placeholder="Fridge, pantry…" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600" htmlFor="food-quantity">Quantity</label>
              <input id="food-quantity" name="quantity" required min="0.01" step="any" type="number" className="form-input" value={form.quantity} onChange={updateField} placeholder="1" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600" htmlFor="food-unit">Unit</label>
              <input id="food-unit" name="unit" required maxLength={20} className="form-input" value={form.unit} onChange={updateField} placeholder="pcs, g, ml…" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600" htmlFor="food-purchase-date">Purchase date</label>
              <input id="food-purchase-date" name="purchaseDate" required type="date" max={form.expirationDate || undefined} className="form-input" value={form.purchaseDate} onChange={updateField} />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600" htmlFor="food-expiration-date">Expiration date</label>
              <input id="food-expiration-date" name="expirationDate" required type="date" min={form.purchaseDate || undefined} className="form-input" value={form.expirationDate} onChange={updateField} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="card-btn" onClick={() => setModalOpen(false)}>Cancel</button>
            <button disabled={saving} type="submit" className="card-btn-fill justify-center sm:w-auto">{saving ? "Saving…" : editingItem ? "Save changes" : "Add product"}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default FoodInventory;
