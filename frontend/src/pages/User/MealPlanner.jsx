import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuClock3, LuPlus, LuTrash2, LuUsers } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];

const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const mondayOfWeek = (date) => {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
};

const formatWeek = (days) => {
  const first = days[0];
  const last = days[6];
  const firstMonth = first.toLocaleDateString(undefined, { month: "short" });
  const lastMonth = last.toLocaleDateString(undefined, { month: "short" });
  return firstMonth === lastMonth
    ? `${firstMonth} ${first.getDate()}–${last.getDate()}, ${last.getFullYear()}`
    : `${firstMonth} ${first.getDate()} – ${lastMonth} ${last.getDate()}, ${last.getFullYear()}`;
};

const MealPlanner = () => {
  const [weekStart, setWeekStart] = useState(() => mondayOfWeek(new Date()));
  const [mealPlans, setMealPlans] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState(null);
  const [recipeId, setRecipeId] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    return date;
  }), [weekStart]);
  const weekStartKey = dateKey(weekStart);
  const plannedBySlot = useMemo(() => new Map(mealPlans.map((plan) => [`${plan.date.slice(0, 10)}-${plan.mealType}`, plan])), [mealPlans]);

  const loadWeek = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(API_PATHS.MEAL_PLANS.GET_WEEK, { params: { weekStart: weekStartKey } });
      setMealPlans(response.data?.mealPlans || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load the meal plan");
    } finally {
      setLoading(false);
    }
  }, [weekStartKey]);

  useEffect(() => {
    loadWeek();
  }, [loadWeek]);

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const response = await axiosInstance.get(API_PATHS.RECIPES.GET_ALL);
        setRecipes(response.data?.recipes || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load recipes");
      }
    };
    loadRecipes();
  }, []);

  const openEditor = (date, mealType) => {
    const slot = plannedBySlot.get(`${date}-${mealType}`);
    setEditor({ date, mealType, mealPlan: slot || null });
    setRecipeId(slot?.recipe?._id || "");
    setNotes(slot?.notes || "");
  };

  const saveMeal = async (event) => {
    event.preventDefault();
    if (!recipeId) return;
    setSaving(true);
    const payload = { date: editor.date, mealType: editor.mealType, recipeId, notes };
    try {
      if (editor.mealPlan) {
        await axiosInstance.put(API_PATHS.MEAL_PLANS.UPDATE(editor.mealPlan._id), payload);
        toast.success("Meal plan updated");
      } else {
        await axiosInstance.post(API_PATHS.MEAL_PLANS.CREATE, payload);
        toast.success("Meal added to your week");
      }
      setEditor(null);
      await loadWeek();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save this meal");
    } finally {
      setSaving(false);
    }
  };

  const removeMeal = async () => {
    if (!editor?.mealPlan) return;
    setSaving(true);
    try {
      await axiosInstance.delete(API_PATHS.MEAL_PLANS.DELETE(editor.mealPlan._id));
      toast.success("Meal removed from your week");
      setEditor(null);
      await loadWeek();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove this meal");
    } finally {
      setSaving(false);
    }
  };

  const todayKey = dateKey(new Date());
  const matchingRecipes = editor
    ? recipes.filter((recipe) => recipe.category === editor.mealType)
    : [];

  return (
    <DashboardLayout activeMenu="Meal Planner">
      <main className="mx-auto max-w-7xl px-2 py-6 md:py-8">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 md:text-2xl">Meal Planner</h1>
              <p className="mt-1 text-sm text-gray-500">Plan breakfast, lunch, and dinner for your week.</p>
            </div>
            <div className="flex items-center gap-2 self-start rounded-lg border border-gray-200 p-1 sm:self-auto">
              <button aria-label="Previous week" onClick={() => setWeekStart((current) => new Date(current.getFullYear(), current.getMonth(), current.getDate() - 7))} className="rounded-md p-2 text-gray-600 hover:bg-gray-100"><LuChevronLeft /></button>
              <span className="min-w-36 text-center text-sm font-medium text-gray-800">{formatWeek(days)}</span>
              <button aria-label="Next week" onClick={() => setWeekStart((current) => new Date(current.getFullYear(), current.getMonth(), current.getDate() + 7))} className="rounded-md p-2 text-gray-600 hover:bg-gray-100"><LuChevronRight /></button>
              <button onClick={() => setWeekStart(mondayOfWeek(new Date()))} className="ml-1 rounded-xl bg-green-50 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-100">Today</button>
            </div>
          </div>
        </section>

        {recipes.length === 0 && !loading && (
          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <span>Add a recipe before planning a meal.</span>
            <Link className="font-medium underline" to="/user/recipes">Go to recipes</Link>
          </div>
        )}

        {loading ? (
          <div className="card mt-5 text-center text-sm text-gray-500">Loading your week…</div>
        ) : (
          <section className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {days.map((date) => {
              const key = dateKey(date);
              const isToday = key === todayKey;
              return (
                <article key={key} className={`card !p-4 ${isToday ? "border-blue-200 ring-1 ring-blue-100" : ""}`}>
                  <div className="mb-3 flex items-center justify-between border-b border-gray-100 pb-3">
                    <div>
                      <h2 className="font-semibold text-gray-900">{date.toLocaleDateString(undefined, { weekday: "long" })}</h2>
                      <p className="text-xs text-gray-500">{date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</p>
                    </div>
                    {isToday && <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">Today</span>}
                  </div>
                  <div className="space-y-2">
                    {MEAL_TYPES.map((mealType) => {
                      const plan = plannedBySlot.get(`${key}-${mealType}`);
                      return (
                        <button key={mealType} onClick={() => openEditor(key, mealType)} className="w-full rounded-xl border border-gray-100 p-3 text-left transition hover:border-green-200 hover:bg-green-50/40">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium uppercase tracking-wide text-gray-400">{mealType}</span>
                            {!plan && <LuPlus className="text-gray-400" />}
                          </div>
                          {plan ? (
                            <div className="mt-1">
                              <p className="font-medium text-gray-800">{plan.recipe?.name || "Recipe unavailable"}</p>
                              <div className="mt-1 flex items-center gap-3 text-xs text-gray-500"><span className="flex items-center gap-1"><LuClock3 /> {plan.recipe?.prepTimeMinutes || "—"} min</span><span className="flex items-center gap-1"><LuUsers /> {plan.recipe?.servings || "—"} servings</span></div>
                              {plan.notes && <p className="mt-2 line-clamp-2 text-xs text-gray-500">{plan.notes}</p>}
                            </div>
                          ) : <p className="mt-1 text-sm text-gray-400">Add a meal</p>}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <Modal isOpen={Boolean(editor)} onClose={() => setEditor(null)} title={editor ? `${editor.mealPlan ? "Edit" : "Plan"} ${editor.mealType}` : "Plan a meal"}>
        {editor && <form onSubmit={saveMeal} className="space-y-4">
          <p className="text-sm text-gray-500">{new Date(`${editor.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          {matchingRecipes.length > 0 ? (
            <div>
              <label htmlFor="meal-recipe" className="text-xs font-medium text-slate-600">Recipe</label>
              <select id="meal-recipe" required className="form-input" value={recipeId} onChange={(event) => setRecipeId(event.target.value)}>
                <option value="">Choose a recipe</option>
                {matchingRecipes.map((recipe) => <option key={recipe._id} value={recipe._id}>{recipe.name}</option>)}
              </select>
              <Link to="/user/recipes" onClick={() => setEditor(null)} className="mt-2 inline-block text-xs font-medium text-primary hover:underline">Browse or add recipes</Link>
            </div>
          ) : (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">There are no {editor.mealType.toLowerCase()} recipes yet. <Link className="font-medium underline" to="/user/recipes">Add a recipe in the {editor.mealType} category.</Link></p>
          )}
          <div>
            <label htmlFor="meal-notes" className="text-xs font-medium text-slate-600">Notes (optional)</label>
            <textarea id="meal-notes" maxLength={300} rows={3} className="form-input" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Prep reminders or serving notes" />
          </div>
          <div className="flex justify-between gap-2 border-t border-gray-100 pt-3">
            {editor.mealPlan ? <button type="button" disabled={saving} className="card-btn text-rose-600 hover:bg-rose-50" onClick={removeMeal}><LuTrash2 /> Remove</button> : <span />}
            <div className="flex gap-2"><button type="button" className="card-btn" onClick={() => setEditor(null)}>Cancel</button><button type="submit" disabled={saving || !recipeId} className="card-btn-fill justify-center sm:w-auto">{saving ? "Saving…" : editor.mealPlan ? "Save changes" : "Add to week"}</button></div>
          </div>
        </form>}
      </Modal>
    </DashboardLayout>
  );
};

export default MealPlanner;
