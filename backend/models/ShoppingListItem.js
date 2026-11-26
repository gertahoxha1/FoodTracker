const mongoose = require("mongoose");

const shoppingListItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    quantity: { type: Number, required: true, min: 0.01 },
    unit: { type: String, required: true, trim: true, maxlength: 20 },
    checked: { type: Boolean, default: false },
    source: { type: String, enum: ["manual", "meal-plan"], default: "manual" },
    weekStart: { type: Date, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

shoppingListItemSchema.index({ owner: 1, weekStart: 1 });

module.exports = mongoose.model("ShoppingListItem", shoppingListItemSchema);
