const mongoose = require("mongoose");

const mealPlanSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    mealType: { type: String, required: true, enum: ["Breakfast", "Lunch", "Dinner", "Snack"] },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe", required: true },
    notes: { type: String, trim: true, maxlength: 300, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

mealPlanSchema.index({ owner: 1, date: 1, mealType: 1 }, { unique: true });

module.exports = mongoose.model("MealPlan", mealPlanSchema);
