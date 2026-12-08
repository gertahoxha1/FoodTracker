const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0.01 },
    unit: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    imageUrl: { type: String, trim: true, default: "", maxlength: 2048 },
    category: {
      type: String,
      enum: ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert", "Other"],
      default: "Other",
    },
    ingredients: { type: [ingredientSchema], required: true, validate: [(value) => value.length > 0, "Add at least one ingredient"] },
    instructions: { type: [String], required: true, validate: [(value) => value.length > 0, "Add at least one preparation step"] },
    prepTimeMinutes: { type: Number, required: true, min: 1 },
    servings: { type: Number, required: true, min: 1 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Recipe", recipeSchema);
