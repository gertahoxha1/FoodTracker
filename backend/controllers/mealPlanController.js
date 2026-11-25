const mongoose = require("mongoose");
const MealPlan = require("../models/MealPlan");
const Recipe = require("../models/Recipe");

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];
const parseDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return date.toISOString().slice(0, 10) === value ? date : null;
};

const validateRecipe = async (recipeId) => {
  if (!mongoose.isValidObjectId(recipeId)) return false;
  return Boolean(await Recipe.exists({ _id: recipeId }));
};

const getMealPlans = async (req, res) => {
  try {
    const weekStart = parseDateOnly(req.query.weekStart);
    if (!weekStart) return res.status(400).json({ message: "weekStart must be a valid YYYY-MM-DD date" });
    const weekEnd = new Date(weekStart.getTime() + 7 * 86400000);
    const mealPlans = await MealPlan.find({
      owner: req.user._id,
      date: { $gte: weekStart, $lt: weekEnd },
    }).populate("recipe", "name category prepTimeMinutes servings").sort({ date: 1, mealType: 1 });
    res.json({ weekStart: req.query.weekStart, mealPlans });
  } catch (error) {
    res.status(500).json({ message: "Could not load meal plans", error: error.message });
  }
};

const createMealPlan = async (req, res) => {
  try {
    const date = parseDateOnly(req.body.date);
    if (!date) return res.status(400).json({ message: "date must be a valid YYYY-MM-DD date" });
    if (!MEAL_TYPES.includes(req.body.mealType)) return res.status(400).json({ message: "mealType must be Breakfast, Lunch, Dinner, or Snack" });
    if (!(await validateRecipe(req.body.recipeId))) return res.status(400).json({ message: "recipeId must refer to an existing recipe" });

    const mealPlan = await MealPlan.create({
      date,
      mealType: req.body.mealType,
      recipe: req.body.recipeId,
      notes: req.body.notes || "",
      owner: req.user._id,
    });
    await mealPlan.populate("recipe", "name category prepTimeMinutes servings");
    res.status(201).json({ message: "Meal planned", mealPlan });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This meal slot is already planned. Update its existing entry instead." });
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not create meal plan", error: error.message });
  }
};

const updateMealPlan = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOne({ _id: req.params.id, owner: req.user._id });
    if (!mealPlan) return res.status(404).json({ message: "Meal plan not found" });

    if (Object.hasOwn(req.body, "date")) {
      const date = parseDateOnly(req.body.date);
      if (!date) return res.status(400).json({ message: "date must be a valid YYYY-MM-DD date" });
      mealPlan.date = date;
    }
    if (Object.hasOwn(req.body, "mealType")) {
      if (!MEAL_TYPES.includes(req.body.mealType)) return res.status(400).json({ message: "mealType must be Breakfast, Lunch, Dinner, or Snack" });
      mealPlan.mealType = req.body.mealType;
    }
    if (Object.hasOwn(req.body, "recipeId")) {
      if (!(await validateRecipe(req.body.recipeId))) return res.status(400).json({ message: "recipeId must refer to an existing recipe" });
      mealPlan.recipe = req.body.recipeId;
    }
    if (Object.hasOwn(req.body, "notes")) mealPlan.notes = req.body.notes;

    await mealPlan.save();
    await mealPlan.populate("recipe", "name category prepTimeMinutes servings");
    res.json({ message: "Meal plan updated", mealPlan });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That meal slot already has a planned meal" });
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update meal plan", error: error.message });
  }
};

const deleteMealPlan = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!mealPlan) return res.status(404).json({ message: "Meal plan not found" });
    res.json({ message: "Meal removed from plan" });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not remove meal", error: error.message });
  }
};

module.exports = { getMealPlans, createMealPlan, updateMealPlan, deleteMealPlan };
