const mongoose = require("mongoose");

const foodItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Produce",
        "Dairy",
        "Meat",
        "Seafood",
        "Bakery",
        "Pantry",
        "Frozen",
        "Beverages",
        "Other",
      ],
    },

    quantity: {
      type: Number,
      required: true,
      min: 0.01,
    },

    unit: {
      type: String,
      required: true,
      trim: true,
    },

    purchaseDate: {
      type: Date,
      required: true,
    },

    expirationDate: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return !this.purchaseDate || value >= this.purchaseDate;
        },
        message: "Expiration date cannot be before purchase date",
      },
    },

    storageLocation: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("FoodItem", foodItemSchema);
