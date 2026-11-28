import { useCallback, useEffect, useState } from "react";
import { LuPencil, LuPlus, LuSearch, LuTrash2 } from "react-icons/lu";
import toast from "react-hot-toast";

import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const CATEGORIES = [
  "Produce",
  "Dairy",
  "Meat",
  "Seafood",
  "Bakery",
  "Pantry",
  "Frozen",
  "Beverages",
  "Other",
];

const localDateString = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(today.getDate()).padStart(2, "0")}`;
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

const formatDate = (date) =>
  new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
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

  // Load food inventory
  const loadItems = useCallback(async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.FOOD_ITEMS.GET_ALL);

      setItems(response.data?.foodItems || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load your inventory",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Open create modal
  const openCreate = () => {
    setEditingItem(null);

    setForm({
      ...EMPTY_FORM,
      purchaseDate: localDateString(),
    });

    setModalOpen(true);
  };

  // Open edit modal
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

  // Update form fields
  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  // Add or update food item
  const saveItem = async (event) => {
    event.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      quantity: Number(form.quantity),
    };

    try {
      if (editingItem) {
        await axiosInstance.put(
          API_PATHS.FOOD_ITEMS.UPDATE(editingItem._id),
          payload,
        );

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

  // Delete food item
  const removeItem = async (item) => {
    if (
      !window.confirm(`Remove ${item.name} from the shared food inventory?`)
    ) {
      return;
    }

    try {
      await axiosInstance.delete(API_PATHS.FOOD_ITEMS.DELETE(item._id));

      setItems((current) => current.filter((entry) => entry._id !== item._id));

      toast.success("Food item removed");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not remove food item",
      );
    }
  };

  // Search and filter inventory
  const filteredItems = items.filter((item) => {
    const matchesQuery = `${item.name} ${item.category} ${item.storageLocation}`
      .toLowerCase()
      .includes(query.toLowerCase());

    return (
      matchesQuery &&
      (statusFilter === "All" || item.expirationStatus === statusFilter)
    );
  });

  const expiringCount = items.filter(
    (item) => item.expirationStatus === "Expiring Soon",
  ).length;

  const expiredCount = items.filter(
    (item) => item.expirationStatus === "Expired",
  ).length;

  return (
    <DashboardLayout activeMenu="Food Inventory">
      <main className="mx-auto max-w-7xl px-2 py-6 md:py-8">
        {/* Page heading and statistics */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-green-600">
                Food Management
              </p>

              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                Food Inventory
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Keep track of what you have and use food before it expires.
              </p>
            </div>

            <button
              onClick={openCreate}
              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 hover:shadow-md sm:w-auto"
            >
              <LuPlus className="text-base" />
              Add food
            </button>
          </div>

          {/* Statistics */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-green-100 bg-green-50/70 p-4 md:p-5">
              <p className="text-sm font-medium text-green-700">
                Total products
              </p>

              <p className="mt-2 text-2xl font-bold text-green-800">
                {items.length}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4 md:p-5">
              <p className="text-sm font-medium text-amber-700">
                Expiring soon
              </p>

              <p className="mt-2 text-2xl font-bold text-amber-800">
                {expiringCount}
              </p>
            </div>

            <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-4 md:p-5">
              <p className="text-sm font-medium text-rose-700">
                Expired products
              </p>

              <p className="mt-2 text-2xl font-bold text-rose-800">
                {expiredCount}
              </p>
            </div>
          </div>

          {/* Search and filter */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <label className="relative grow">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                aria-label="Search inventory"
                placeholder="Search products, categories, or location"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>

            <select
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 sm:w-48"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              {["All", "Fresh", "Expiring Soon", "Expired"].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>
        </section>

        {/* Food inventory products */}
        <section className="mt-6">
          {loading ? (
            <div className="rounded-2xl border border-gray-100 bg-white py-12 text-center text-sm text-gray-500 shadow-sm">
              Loading inventory...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white py-14 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
                <LuSearch size={24} />
              </div>

              <h2 className="mt-4 font-semibold text-gray-800">
                {items.length
                  ? "No matching products"
                  : "Your inventory is empty"}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {items.length
                  ? "Try another search or status filter."
                  : "Add your first food item to start tracking expiration dates."}
              </p>

              {!items.length && (
                <button
                  onClick={openCreate}
                  className="mx-auto mt-5 flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                  <LuPlus />
                  Add food
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item._id}
                  className="flex flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-gray-900">
                        {item.name}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.category} · {item.quantity} {item.unit}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        STATUS_STYLES[item.expirationStatus] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.expirationStatus}
                    </span>
                  </div>

                  {/* Product details */}
                  <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-gray-400">
                        Expires
                      </dt>

                      <dd className="mt-1 font-medium text-gray-700">
                        {formatDate(item.expirationDate)}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-medium text-gray-400">
                        Stored in
                      </dt>

                      <dd className="mt-1 font-medium text-gray-700">
                        {item.storageLocation}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-medium text-gray-400">
                        Purchased
                      </dt>

                      <dd className="mt-1 font-medium text-gray-700">
                        {formatDate(item.purchaseDate)}
                      </dd>
                    </div>
                  </dl>

                  {/* Actions */}
                  <div className="mt-6 flex justify-end gap-2 border-t border-gray-100 pt-4">
                    <button
                      aria-label={`Edit ${item.name}`}
                      onClick={() => openEdit(item)}
                      className="flex items-center gap-2 rounded-lg border border-green-100 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 transition hover:bg-green-100"
                    >
                      <LuPencil />
                      Edit
                    </button>

                    <button
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item)}
                      className="flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
                    >
                      <LuTrash2 />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Add / Edit food modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? "Edit food item" : "Add food item"}
      >
        <form onSubmit={saveItem} className="space-y-4">
          <div>
            <label
              className="mb-1 block text-sm font-medium text-gray-700"
              htmlFor="food-name"
            >
              Product name
            </label>

            <input
              id="food-name"
              name="name"
              required
              maxLength={100}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
              value={form.name}
              onChange={updateField}
              placeholder="e.g. Baby spinach"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-sm font-medium text-gray-700"
                htmlFor="food-category"
              >
                Category
              </label>

              <select
                id="food-category"
                name="category"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={form.category}
                onChange={updateField}
              >
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="mb-1 block text-sm font-medium text-gray-700"
                htmlFor="food-location"
              >
                Storage location
              </label>

              <input
                id="food-location"
                name="storageLocation"
                required
                maxLength={60}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={form.storageLocation}
                onChange={updateField}
                placeholder="Fridge, pantry..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-sm font-medium text-gray-700"
                htmlFor="food-quantity"
              >
                Quantity
              </label>

              <input
                id="food-quantity"
                name="quantity"
                required
                min="0.01"
                step="any"
                type="number"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={form.quantity}
                onChange={updateField}
                placeholder="1"
              />
            </div>

            <div>
              <label
                className="mb-1 block text-sm font-medium text-gray-700"
                htmlFor="food-unit"
              >
                Unit
              </label>

              <input
                id="food-unit"
                name="unit"
                required
                maxLength={20}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={form.unit}
                onChange={updateField}
                placeholder="pcs, g, ml..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                className="mb-1 block text-sm font-medium text-gray-700"
                htmlFor="food-purchase-date"
              >
                Purchase date
              </label>

              <input
                id="food-purchase-date"
                name="purchaseDate"
                required
                type="date"
                max={form.expirationDate || undefined}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={form.purchaseDate}
                onChange={updateField}
              />
            </div>

            <div>
              <label
                className="mb-1 block text-sm font-medium text-gray-700"
                htmlFor="food-expiration-date"
              >
                Expiration date
              </label>

              <input
                id="food-expiration-date"
                name="expirationDate"
                required
                type="date"
                min={form.purchaseDate || undefined}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={form.expirationDate}
                onChange={updateField}
              />
            </div>
          </div>

          {/* Modal buttons */}
          <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 pt-4 sm:flex-row">
            <button
              type="button"
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>

            <button
              disabled={saving}
              type="submit"
              className="flex items-center justify-center rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingItem
                  ? "Save changes"
                  : "Add product"}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default FoodInventory;
