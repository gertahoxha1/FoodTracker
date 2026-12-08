import { useContext, useEffect, useState } from "react";
import { LuBookOpen, LuClock3, LuHeart, LuImage, LuPlus, LuSearch, LuSparkles, LuTrash2, LuUpload, LuUsers } from "react-icons/lu";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import { UserContext } from "../../context/userContext";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import uploadImage from "../../utils/uploadImage";

const CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert", "Other"];
const EMPTY_RECIPE = {
  name: "",
  description: "",
  imageUrl: "",
  category: "Other",
  prepTimeMinutes: "30",
  servings: "2",
  ingredients: [{ name: "", quantity: "", unit: "" }],
  instructions: [""],
};

const Recipes = () => {
  const { user } = useContext(UserContext);
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [form, setForm] = useState(EMPTY_RECIPE);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);

  const getRecommendations = async () => {
    setRecommendationsOpen(true);
    setRecommendationsLoading(true);
    try {
      const response = await axiosInstance.post(API_PATHS.AI.RECIPE_RECOMMENDATIONS, { limit: 5 });
      setRecommendations(response.data?.recommendations || []);
      setAiEnabled(Boolean(response.data?.aiEnabled));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not get recipe recommendations");
    } finally {
      setRecommendationsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(API_PATHS.RECIPES.GET_ALL, {
          params: {
            search: search.trim() || undefined,
            category: category || undefined,
            favoritesOnly: favoritesOnly ? "true" : undefined,
          },
        });
        if (active) setRecipes(response.data?.recipes || []);
      } catch (error) {
        if (active) toast.error(error.response?.data?.message || "Could not load recipes");
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [search, category, favoritesOnly]);

  const openCreate = () => {
    setEditingRecipe(null);
    setForm({ ...EMPTY_RECIPE, ingredients: [{ name: "", quantity: "", unit: "" }], instructions: [""] });
    setFormOpen(true);
  };

  const openEdit = (recipe) => {
    setEditingRecipe(recipe);
    setForm({
      name: recipe.name,
      description: recipe.description || "",
      imageUrl: recipe.imageUrl || "",
      category: recipe.category,
      prepTimeMinutes: String(recipe.prepTimeMinutes),
      servings: String(recipe.servings),
      ingredients: recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity: String(ingredient.quantity),
        unit: ingredient.unit,
      })),
      instructions: [...recipe.instructions],
    });
    setFormOpen(true);
  };

  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleRecipeImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageUploading(true);
    try {
      const result = await uploadImage(file);
      setForm((current) => ({ ...current, imageUrl: result.imageUrl || "" }));
      toast.success("Recipe photo uploaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not upload recipe photo");
    } finally {
      setImageUploading(false);
    }
  };

  const updateIngredient = (index, key, value) => {
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.map((ingredient, i) => i === index ? { ...ingredient, [key]: value } : ingredient),
    }));
  };

  const updateInstruction = (index, value) => {
    setForm((current) => ({
      ...current,
      instructions: current.instructions.map((step, i) => i === index ? value : step),
    }));
  };

  const saveRecipe = async (event) => {
    event.preventDefault();
    if (!hasValidIngredients) {
      toast.error("Complete each ingredient with a name, quantity, and unit.");
      return;
    }
    if (!hasValidInstructions) {
      toast.error("Complete or remove each empty preparation step.");
      return;
    }

    setSaving(true);
    const payload = {
      ...form,
      prepTimeMinutes: Number(form.prepTimeMinutes),
      servings: Number(form.servings),
      ingredients: form.ingredients.map((ingredient) => ({ ...ingredient, quantity: Number(ingredient.quantity) })),
      instructions: form.instructions.map((step) => step.trim()),
    };
    try {
      if (editingRecipe) {
        const response = await axiosInstance.put(API_PATHS.RECIPES.UPDATE(editingRecipe._id), payload);
        const savedRecipe = response.data?.recipe;
        setRecipes((current) => current.map((recipe) => recipe._id === editingRecipe._id
          ? { ...recipe, ...savedRecipe, createdBy: recipe.createdBy, isFavorite: recipe.isFavorite }
          : recipe));
        setSelectedRecipe(null);
      } else {
        const response = await axiosInstance.post(API_PATHS.RECIPES.CREATE, payload);
        const savedRecipe = response.data?.recipe;
        if (savedRecipe) {
          setRecipes((current) => [{ ...savedRecipe, isFavorite: false }, ...current.filter((recipe) => recipe._id !== savedRecipe._id)]);
        }
        // Clear filters that could hide a newly created, non-favourite recipe.
        setFavoritesOnly(false);
        setSearch("");
        setCategory("");
      }
      setFormOpen(false);
      toast.success(editingRecipe ? "Recipe updated" : "Recipe added to the catalogue");
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data?.error || "Could not save recipe");
    } finally {
      setSaving(false);
    }
  };

  const toggleFavorite = async (recipe) => {
    const isFavorite = !recipe.isFavorite;
    try {
      await axiosInstance.put(API_PATHS.RECIPES.SET_FAVORITE(recipe._id), { isFavorite });
      if (favoritesOnly && !isFavorite) {
        setRecipes((current) => current.filter((item) => item._id !== recipe._id));
      } else {
        setRecipes((current) => current.map((item) => item._id === recipe._id ? { ...item, isFavorite } : item));
      }
      if (selectedRecipe?._id === recipe._id) setSelectedRecipe((current) => ({ ...current, isFavorite }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update favourite");
    }
  };

  const deleteRecipe = async (recipe) => {
    if (!window.confirm(`Delete the recipe “${recipe.name}”?`)) return;
    try {
      await axiosInstance.delete(API_PATHS.RECIPES.DELETE(recipe._id));
      setRecipes((current) => current.filter((item) => item._id !== recipe._id));
      setSelectedRecipe(null);
      toast.success("Recipe deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete recipe");
    }
  };

  const hasValidIngredients = form.ingredients.every((ingredient) => ingredient.name.trim() && Number(ingredient.quantity) > 0 && ingredient.unit.trim());
  const hasValidInstructions = form.instructions.every((step) => step.trim());
  const canEditSelected = user?.role === "admin" || selectedRecipe?.createdBy?._id === user?._id;

  return (
    <DashboardLayout activeMenu="Recipes">
      <main className="mx-auto max-w-7xl px-2 py-6 md:py-8">
        <section className="card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 md:text-2xl">Recipes</h1>
              <p className="mt-1 text-sm text-gray-500">Browse the catalogue, save favourites, or share a recipe.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button onClick={getRecommendations} disabled={recommendationsLoading} className="card-btn justify-center border-green-200 text-green-700 hover:bg-green-50 sm:w-auto"><LuSparkles /> {recommendationsLoading ? "Finding matches…" : "Use my inventory"}</button>
              <button onClick={openCreate} className="card-btn-fill justify-center sm:w-auto"><LuPlus /> Add recipe</button>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label className="relative grow">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="form-input !mt-0 !pl-10" aria-label="Search recipes" placeholder="Search recipes or ingredients" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <select aria-label="Filter recipes by category" className="form-input !mt-0 sm:w-48" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map((value) => <option key={value}>{value}</option>)}
            </select>
            <button onClick={() => setFavoritesOnly((value) => !value)} className={`card-btn justify-center ${favoritesOnly ? "border-rose-200 bg-rose-50 text-rose-700" : ""}`}>
              <LuHeart className={favoritesOnly ? "fill-rose-500" : ""} /> {favoritesOnly ? "Favourites" : "Show favourites"}
            </button>
          </div>
        </section>

        {recommendationsOpen && <section className="card mt-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900"><LuSparkles className="text-green-600" /> Recipes for your inventory</h2>
              <p className="mt-1 text-sm text-gray-500">Matches use your available inventory; expired products are left out.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">{aiEnabled ? "AI explanations" : "Inventory matching"}</span>
              <button className="card-btn !px-3 !py-1.5" onClick={() => setRecommendationsOpen(false)}>Close</button>
            </div>
          </div>
          {recommendationsLoading ? <p className="mt-5 text-sm text-gray-500">Checking your ingredients…</p> : recommendations.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-gray-200 p-5 text-center">
              <p className="text-sm font-medium text-gray-700">No recipe matches found yet</p>
              <p className="mt-1 text-sm text-gray-500">Add recipes and food items with at least one ingredient name in common.</p>
            </div>
          ) : <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {recommendations.map((item) => <article key={item.recipe._id} className="rounded-xl border border-gray-100 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><span className="text-xs font-medium text-primary">{item.recipe.category}</span><h3 className="mt-1 font-semibold text-gray-900">{item.recipe.name}</h3></div>
                <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">{item.matchPercentage}% match</span>
              </div>
              <p className="mt-2 text-sm text-gray-600">{item.explanation}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.matchedIngredients.map((name) => <span key={`have-${name}`} className="rounded-full bg-green-50 px-2.5 py-1 text-xs text-green-700">Have: {name}</span>)}
                {item.missingIngredients.map((ingredient) => <span key={`need-${ingredient.name}`} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-800">Need: {ingredient.name}</span>)}
              </div>
              <div className="mt-4 flex justify-end"><button className="card-btn" onClick={() => setSelectedRecipe(item.recipe)}>View recipe</button></div>
            </article>)}
          </div>}
        </section>}

        <section className="mt-5">
          {loading ? (
            <div className="card text-center text-sm text-gray-500">Loading recipes…</div>
          ) : recipes.length === 0 ? (
            <div className="card py-12 text-center">
              <LuBookOpen className="mx-auto text-3xl text-gray-300" />
              <h2 className="mt-3 font-medium text-gray-800">{favoritesOnly ? "No favourite recipes yet" : "No recipes found"}</h2>
              <p className="mt-1 text-sm text-gray-500">{favoritesOnly ? "Tap the heart on a recipe to save it here." : "Try another search, or add a recipe to the catalogue."}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {recipes.map((recipe) => (
                <article key={recipe._id} className="card group relative flex flex-col overflow-hidden !bg-transparent !p-5">
                  {recipe.imageUrl && <>
                    <img src={recipe.imageUrl} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-105 group-hover:opacity-45" />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-white/55" />
                  </>}
                  <div className="relative z-10 flex grow flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-medium text-primary">{recipe.category}</span>
                        <h2 className="mt-1 text-lg font-semibold text-gray-900">{recipe.name}</h2>
                      </div>
                      <button aria-label={recipe.isFavorite ? `Remove ${recipe.name} from favourites` : `Add ${recipe.name} to favourites`} onClick={() => toggleFavorite(recipe)} className={`rounded-full p-2 ${recipe.isFavorite ? "bg-rose-50 text-rose-600" : "bg-white/80 text-gray-400 hover:text-rose-500"}`}>
                        <LuHeart className={recipe.isFavorite ? "fill-rose-500" : ""} />
                      </button>
                    </div>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-600">{recipe.description || "A recipe shared with the catalogue."}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1"><LuClock3 /> {recipe.prepTimeMinutes} min</span>
                      <span className="flex items-center gap-1"><LuUsers /> {recipe.servings} servings</span>
                      <span>{recipe.ingredients.length} ingredients</span>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-gray-200/80 pt-3">
                      <span className="text-xs text-gray-600">By {recipe.createdBy?.name || "FoodTracker user"}</span>
                      <button className="card-btn bg-white/90" onClick={() => setSelectedRecipe(recipe)}>View recipe</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={editingRecipe ? "Edit recipe" : "Add a recipe"}>
        <form onSubmit={saveRecipe} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="recipe-name" className="text-xs font-medium text-slate-600">Recipe name</label>
              <input id="recipe-name" name="name" required maxLength={120} className="form-input" value={form.name} onChange={setField} placeholder="e.g. Vegetable stir-fry" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="recipe-description" className="text-xs font-medium text-slate-600">Description</label>
              <textarea id="recipe-description" name="description" maxLength={500} rows={2} className="form-input" value={form.description} onChange={setField} placeholder="A short introduction" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">Recipe photo (optional)</label>
              {form.imageUrl && <div className="relative mt-2 h-32 overflow-hidden rounded-xl border border-gray-100">
                <img src={form.imageUrl} alt="Recipe preview" className="h-full w-full object-cover" />
                <button type="button" onClick={() => setForm((current) => ({ ...current, imageUrl: "" }))} className="absolute right-2 top-2 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm hover:text-rose-600">Remove photo</button>
              </div>}
              <label className={`mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-green-200 bg-green-50/50 px-4 py-3 text-sm font-medium text-green-800 transition hover:bg-green-50 ${imageUploading ? "pointer-events-none opacity-60" : ""}`}>
                {imageUploading ? <LuImage className="animate-pulse" /> : <LuUpload />}
                {imageUploading ? "Uploading photo…" : form.imageUrl ? "Choose a different photo" : "Upload a photo of this recipe"}
                <input type="file" accept="image/jpeg,image/png,image/jpg" className="sr-only" disabled={imageUploading} onChange={handleRecipeImage} />
              </label>
              <p className="mt-1 text-xs text-gray-500">The image will appear softly faded behind the recipe card title.</p>
            </div>
            <div>
              <label htmlFor="recipe-category" className="text-xs font-medium text-slate-600">Category</label>
              <select id="recipe-category" name="category" className="form-input" value={form.category} onChange={setField}>{CATEGORIES.map((value) => <option key={value}>{value}</option>)}</select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label htmlFor="recipe-time" className="text-xs font-medium text-slate-600">Prep time (min)</label><input id="recipe-time" name="prepTimeMinutes" type="number" min="1" required className="form-input" value={form.prepTimeMinutes} onChange={setField} /></div>
              <div><label htmlFor="recipe-servings" className="text-xs font-medium text-slate-600">Servings</label><input id="recipe-servings" name="servings" type="number" min="1" required className="form-input" value={form.servings} onChange={setField} /></div>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-medium">Ingredients</h4><button type="button" className="card-btn" onClick={() => setForm((current) => ({ ...current, ingredients: [...current.ingredients, { name: "", quantity: "", unit: "" }] }))}><LuPlus /> Add ingredient</button></div>
            <div className="space-y-2">
              {form.ingredients.map((ingredient, index) => (
                <div key={`ingredient-${index}`} className="grid grid-cols-[minmax(0,1fr)_5rem_5rem_auto] gap-2">
                  <input aria-label={`Ingredient ${index + 1} name`} required className="form-input !mt-0" placeholder="Ingredient" value={ingredient.name} onChange={(event) => updateIngredient(index, "name", event.target.value)} />
                  <input aria-label={`Ingredient ${index + 1} quantity`} required type="number" min="0.01" step="any" className="form-input !mt-0" placeholder="Qty" value={ingredient.quantity} onChange={(event) => updateIngredient(index, "quantity", event.target.value)} />
                  <input aria-label={`Ingredient ${index + 1} unit`} required className="form-input !mt-0" placeholder="Unit" value={ingredient.unit} onChange={(event) => updateIngredient(index, "unit", event.target.value)} />
                  <button type="button" aria-label={`Remove ingredient ${index + 1}`} disabled={form.ingredients.length === 1} onClick={() => setForm((current) => ({ ...current, ingredients: current.ingredients.filter((_, i) => i !== index) }))} className="px-2 text-gray-400 hover:text-rose-600 disabled:opacity-30"><LuTrash2 /></button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-medium">Preparation</h4><button type="button" className="card-btn" onClick={() => setForm((current) => ({ ...current, instructions: [...current.instructions, ""] }))}><LuPlus /> Add step</button></div>
            <div className="space-y-2">
              {form.instructions.map((step, index) => (
                <div key={`step-${index}`} className="flex gap-2">
                  <span className="pt-3 text-sm text-gray-400">{index + 1}.</span>
                  <textarea aria-label={`Preparation step ${index + 1}`} required rows={2} className="form-input !mt-0" placeholder="Describe this step" value={step} onChange={(event) => updateInstruction(index, event.target.value)} />
                  <button type="button" aria-label={`Remove step ${index + 1}`} disabled={form.instructions.length === 1} onClick={() => setForm((current) => ({ ...current, instructions: current.instructions.filter((_, i) => i !== index) }))} className="px-2 text-gray-400 hover:text-rose-600 disabled:opacity-30"><LuTrash2 /></button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button type="button" className="card-btn" onClick={() => setFormOpen(false)}>Cancel</button>
            <button type="submit" disabled={saving} className="card-btn-fill justify-center sm:w-auto">{saving ? "Saving…" : editingRecipe ? "Save changes" : "Add recipe"}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(selectedRecipe)} onClose={() => setSelectedRecipe(null)} title={selectedRecipe?.name || "Recipe details"}>
        {selectedRecipe && <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500"><span className="rounded-full bg-green-50 px-3 py-1 text-green-700">{selectedRecipe.category}</span><span>{selectedRecipe.prepTimeMinutes} min</span><span>{selectedRecipe.servings} servings</span></div>
          {selectedRecipe.description && <p className="text-sm text-gray-600">{selectedRecipe.description}</p>}
          <div><h4 className="font-medium text-gray-900">Ingredients</h4><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-600">{selectedRecipe.ingredients.map((ingredient, index) => <li key={`${ingredient.name}-${index}`}>{ingredient.quantity} {ingredient.unit} {ingredient.name}</li>)}</ul></div>
          <div><h4 className="font-medium text-gray-900">Preparation</h4><ol className="mt-2 list-inside list-decimal space-y-2 text-sm text-gray-600">{selectedRecipe.instructions.map((step, index) => <li key={`instruction-${index}`}>{step}</li>)}</ol></div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-3">
            <button className="card-btn" onClick={() => toggleFavorite(selectedRecipe)}><LuHeart className={selectedRecipe.isFavorite ? "fill-rose-500 text-rose-600" : ""} /> {selectedRecipe.isFavorite ? "Favourited" : "Favourite"}</button>
            {canEditSelected && <><button className="card-btn" onClick={() => { setSelectedRecipe(null); openEdit(selectedRecipe); }}>Edit</button><button className="card-btn text-rose-600" onClick={() => deleteRecipe(selectedRecipe)}><LuTrash2 /> Delete</button></>}
          </div>
        </div>}
      </Modal>
    </DashboardLayout>
  );
};

export default Recipes;
