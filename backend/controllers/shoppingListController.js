const ShoppingListItem = require("../models/ShoppingListItem");
const MealPlan = require("../models/MealPlan");
const FoodItem = require("../models/FoodItem");

const parseDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return date.toISOString().slice(0, 10) === value ? date : null;
};

const normalizeProductName = (name) => name
  .trim()
  .toLocaleLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9 ]/g, " ")
  .replace(/\s+/g, " ")
  .split(" ")
  .map((word) => {
    if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
    if (word.length > 4 && /(ches|shes|xes|zes|oes)$/.test(word)) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("s") && !/(ss|us|is)$/.test(word)) return word.slice(0, -1);
    return word;
  })
  .join(" ");

const ingredientKey = (name, unit) => `${normalizeProductName(name)}::${unit.trim().toLocaleLowerCase()}`;

const getWeekShoppingData = async (owner, weekStart) => {
  const weekEnd = new Date(weekStart.getTime() + 7 * 86400000);
  const today = new Date();
  const startOfToday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

  const [shoppingItems, mealPlans, inventory] = await Promise.all([
    ShoppingListItem.find({ owner, weekStart }).sort({ checked: 1, name: 1 }),
    MealPlan.find({ owner, date: { $gte: weekStart, $lt: weekEnd } }).populate("recipe", "ingredients"),
    // FoodItem is shared inventory and does not have an owner field.
    FoodItem.find({ expirationDate: { $gte: startOfToday } }).select("name quantity unit"),
  ]);

  const required = new Map();
  mealPlans.forEach((plan) => {
    (plan.recipe?.ingredients || []).forEach((ingredient) => {
      const key = ingredientKey(ingredient.name, ingredient.unit);
      const existing = required.get(key) || {
        name: ingredient.name.trim(),
        unit: ingredient.unit.trim(),
        requiredQuantity: 0,
      };
      existing.requiredQuantity += ingredient.quantity;
      required.set(key, existing);
    });
  });

  const available = new Map();
  inventory.forEach((item) => {
    const key = ingredientKey(item.name, item.unit);
    available.set(key, (available.get(key) || 0) + item.quantity);
  });

  const bought = new Map();
  shoppingItems.filter((item) => item.checked).forEach((item) => {
    const key = ingredientKey(item.name, item.unit);
    bought.set(key, (bought.get(key) || 0) + item.quantity);
  });

  const ingredientComparison = [...required.values()].map((item) => {
    const key = ingredientKey(item.name, item.unit);
    const availableQuantity = available.get(key) || 0;
    const boughtQuantity = bought.get(key) || 0;
    const neededQuantity = Math.max(0, item.requiredQuantity - availableQuantity - boughtQuantity);
    return {
      ...item,
      availableQuantity,
      boughtQuantity,
      neededQuantity,
      covered: neededQuantity === 0,
    };
  }).sort((a, b) => a.name.localeCompare(b.name));

  return {
    shoppingItems,
    ingredientComparison,
    plannedMealCount: mealPlans.length,
  };
};

const getShoppingList = async (req, res) => {
  try {
    const weekStart = parseDateOnly(req.query.weekStart);
    if (!weekStart) return res.status(400).json({ message: "weekStart must be a valid YYYY-MM-DD date" });
    res.json({ weekStart: req.query.weekStart, ...(await getWeekShoppingData(req.user._id, weekStart)) });
  } catch (error) {
    res.status(500).json({ message: "Could not load shopping list", error: error.message });
  }
};

const addShoppingListItem = async (req, res) => {
  try {
    const weekStart = parseDateOnly(req.body.weekStart);
    if (!weekStart) return res.status(400).json({ message: "weekStart must be a valid YYYY-MM-DD date" });
    const item = await ShoppingListItem.create({
      name: req.body.name,
      quantity: req.body.quantity,
      unit: req.body.unit,
      weekStart,
      owner: req.user._id,
      source: "manual",
    });
    res.status(201).json({ message: "Item added to shopping list", shoppingItem: item });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not add shopping list item", error: error.message });
  }
};

const updateShoppingListItem = async (req, res) => {
  try {
    const item = await ShoppingListItem.findOne({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Shopping list item not found" });

    if (item.source !== "manual" && ["name", "quantity", "unit"].some((field) => Object.hasOwn(req.body, field))) {
      return res.status(400).json({ message: "Generated items are refreshed from the meal plan; only their checked status can be changed" });
    }
    for (const field of ["name", "quantity", "unit"]) {
      if (Object.hasOwn(req.body, field)) item[field] = req.body[field];
    }
    if (Object.hasOwn(req.body, "checked")) {
      if (typeof req.body.checked !== "boolean") return res.status(400).json({ message: "checked must be true or false" });
      item.checked = req.body.checked;
    }
    await item.save();
    res.json({ message: "Shopping list item updated", shoppingItem: item });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update shopping list item", error: error.message });
  }
};

const deleteShoppingListItem = async (req, res) => {
  try {
    const item = await ShoppingListItem.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!item) return res.status(404).json({ message: "Shopping list item not found" });
    res.json({ message: "Shopping list item removed" });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not remove shopping list item", error: error.message });
  }
};

const generateShoppingList = async (req, res) => {
  try {
    const weekStart = parseDateOnly(req.body.weekStart);
    if (!weekStart) return res.status(400).json({ message: "weekStart must be a valid YYYY-MM-DD date" });
    const owner = req.user._id;
    const weekEnd = new Date(weekStart.getTime() + 7 * 86400000);
    const mealPlans = await MealPlan.find({ owner, date: { $gte: weekStart, $lt: weekEnd } }).populate("recipe", "ingredients");
    const [inventory, checkedItems] = await Promise.all([
      // FoodItem is shared inventory and does not have an owner field.
      FoodItem.find().select("name quantity unit expirationDate"),
      ShoppingListItem.find({ owner, weekStart, checked: true }).select("name quantity unit"),
    ]);
    const required = new Map();
    mealPlans.forEach((plan) => {
      (plan.recipe?.ingredients || []).forEach((ingredient) => {
        const key = ingredientKey(ingredient.name, ingredient.unit);
        const existing = required.get(key) || { name: ingredient.name.trim(), unit: ingredient.unit.trim(), quantity: 0 };
        existing.quantity += ingredient.quantity;
        required.set(key, existing);
      });
    });

    const today = new Date();
    const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    const available = new Map();
    inventory.forEach((item) => {
      const expiration = new Date(item.expirationDate);
      const expirationUtc = Date.UTC(expiration.getUTCFullYear(), expiration.getUTCMonth(), expiration.getUTCDate());
      if (expirationUtc < todayUtc) return;
      const key = ingredientKey(item.name, item.unit);
      available.set(key, (available.get(key) || 0) + item.quantity);
    });
    checkedItems.forEach((item) => {
      const key = ingredientKey(item.name, item.unit);
      available.set(key, (available.get(key) || 0) + item.quantity);
    });

    const generatedItems = [...required.values()].flatMap((item) => {
      const key = ingredientKey(item.name, item.unit);
      const needed = Math.max(0, item.quantity - (available.get(key) || 0));
      return needed > 0 ? [{
        name: item.name,
        quantity: Number(needed.toFixed(3)),
        unit: item.unit,
        weekStart,
        owner,
        source: "meal-plan",
      }] : [];
    });

    await ShoppingListItem.deleteMany({ owner, weekStart, source: "meal-plan", checked: false });
    if (generatedItems.length) await ShoppingListItem.insertMany(generatedItems);
    const data = await getWeekShoppingData(owner, weekStart);
    res.json({
      message: mealPlans.length ? "Shopping list generated from planned meals" : "No meals are planned for this week",
      weekStart: req.body.weekStart,
      ...data,
    });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not generate shopping list", error: error.message });
  }
};

module.exports = {
  getShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  deleteShoppingListItem,
  generateShoppingList,
};
