const Recipe = require("../models/Recipe");
const MealPlan = require("../models/MealPlan");
const User = require("../models/User");

const editableFields = ["name", "description", "imageUrl", "category", "ingredients", "instructions", "prepTimeMinutes", "servings"];
const pickEditableFields = (body) => Object.fromEntries(
  editableFields.filter((field) => Object.hasOwn(body, field)).map((field) => [field, body[field]]),
);

const getRecipes = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      const safeSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
        { "ingredients.name": { $regex: safeSearch, $options: "i" } },
      ];
    }

    const user = await User.findById(req.user._id).select("favoriteRecipes");
    if (req.query.favoritesOnly === "true") {
      filter._id = { $in: user?.favoriteRecipes || [] };
    }

    const recipes = await Recipe.find(filter)
      .populate("createdBy", "name")
      .sort({ name: 1 });
    const favoriteIds = new Set((user?.favoriteRecipes || []).map((id) => id.toString()));
    res.json({
      recipes: recipes.map((recipe) => ({
        ...recipe.toObject(),
        isFavorite: favoriteIds.has(recipe._id.toString()),
      })),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load recipes", error: error.message });
  }
};

const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate("createdBy", "name");
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    const user = await User.findById(req.user._id).select("favoriteRecipes");
    const isFavorite = user?.favoriteRecipes?.some((id) => id.equals(recipe._id)) || false;
    res.json({ ...recipe.toObject(), isFavorite });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not load recipe", error: error.message });
  }
};

const createRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.create({ ...pickEditableFields(req.body), createdBy: req.user._id });
    res.status(201).json({ message: "Recipe created", recipe });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not create recipe", error: error.message });
  }
};

const updateRecipe = async (req, res) => {
  try {
    const accessFilter = { _id: req.params.id };
    if (req.user.role !== "admin") accessFilter.createdBy = req.user._id;
    const recipe = await Recipe.findOne(accessFilter);
    if (!recipe) return res.status(404).json({ message: "Recipe not found or you cannot edit it" });
    Object.assign(recipe, pickEditableFields(req.body));
    await recipe.save();
    res.json({ message: "Recipe updated", recipe });
  } catch (error) {
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update recipe", error: error.message });
  }
};

const deleteRecipe = async (req, res) => {
  try {
    const accessFilter = { _id: req.params.id };
    if (req.user.role !== "admin") accessFilter.createdBy = req.user._id;
    const recipe = await Recipe.findOne(accessFilter);
    if (!recipe) return res.status(404).json({ message: "Recipe not found or you cannot delete it" });
    if (await MealPlan.exists({ recipe: recipe._id })) {
      return res.status(409).json({ message: "Remove this recipe from meal plans before deleting it" });
    }
    await recipe.deleteOne();
    await User.updateMany({ favoriteRecipes: recipe._id }, { $pull: { favoriteRecipes: recipe._id } });
    res.json({ message: "Recipe deleted" });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not delete recipe", error: error.message });
  }
};

const setRecipeFavorite = async (req, res) => {
  try {
    if (typeof req.body.isFavorite !== "boolean") {
      return res.status(400).json({ message: "isFavorite must be true or false" });
    }
    const recipe = await Recipe.findById(req.params.id).select("_id");
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    const update = req.body.isFavorite
      ? { $addToSet: { favoriteRecipes: recipe._id } }
      : { $pull: { favoriteRecipes: recipe._id } };
    await User.updateOne({ _id: req.user._id }, update);
    res.json({ message: req.body.isFavorite ? "Recipe added to favourites" : "Recipe removed from favourites", isFavorite: req.body.isFavorite });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update favourite", error: error.message });
  }
};

module.exports = { getRecipes, getRecipeById, createRecipe, updateRecipe, deleteRecipe, setRecipeFavorite };
