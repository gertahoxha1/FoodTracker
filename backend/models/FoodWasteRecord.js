const mongoose = require("mongoose");

const foodWasteRecordSchema = new mongoose.Schema(
  {
    foodItem: { type: mongoose.Schema.Types.ObjectId, ref: "FoodItem", default: null },
    productName: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      required: true,
      enum: ["Produce", "Dairy", "Meat", "Seafood", "Meat & Seafood", "Bakery", "Pantry", "Frozen", "Beverages", "Other"],
    },
    quantity: { type: Number, required: true, min: 0.01 },
    unit: { type: String, required: true, trim: true, maxlength: 20 },
    reason: {
      type: String,
      required: true,
      enum: ["Expired", "Spoiled", "Over-prepared", "Bought too much", "Other"],
    },
    discardedAt: { type: Date, required: true, default: Date.now },
    notes: { type: String, trim: true, maxlength: 300, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

foodWasteRecordSchema.index({ owner: 1, discardedAt: -1 });

module.exports = mongoose.model("FoodWasteRecord", foodWasteRecordSchema);
