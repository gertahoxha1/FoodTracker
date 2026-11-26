const FoodItem = require("../models/FoodItem");

const getExpirationStatus = (expirationDate) => {
  const today = new Date();

  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );

  const expiration = new Date(expirationDate);

  const expirationUtc = Date.UTC(
    expiration.getUTCFullYear(),
    expiration.getUTCMonth(),
    expiration.getUTCDate()
  );

  const daysUntilExpiration = Math.round(
    (expirationUtc - todayUtc) / 86400000
  );

  if (daysUntilExpiration < 0) return "Expired";
  if (daysUntilExpiration <= 7) return "Expiring Soon";

  return "Fresh";
};

const asDateOnly = (date) =>
  new Date(date).toISOString().slice(0, 10);

const serializeFoodItem = (item) => {
  const foodItem = item.toObject();

  return {
    ...foodItem,
    purchaseDate: asDateOnly(foodItem.purchaseDate),
    expirationDate: asDateOnly(foodItem.expirationDate),
    expirationStatus: getExpirationStatus(foodItem.expirationDate),
  };
};

const editableFields = [
  "name",
  "category",
  "quantity",
  "unit",
  "purchaseDate",
  "expirationDate",
  "storageLocation",
];

const pickEditableFields = (body) =>
  Object.fromEntries(
    editableFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]])
  );

// GET ALL SHARED FOOD ITEMS
const getFoodItems = async (req, res) => {
  try {
    const items = await FoodItem.find().sort({
      expirationDate: 1,
      name: 1,
    });

    res.json({
      foodItems: items.map(serializeFoodItem),
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not load food inventory",
      error: error.message,
    });
  }
};

// GET SHARED DASHBOARD SUMMARY
const getFoodDashboardSummary = async (req, res) => {
  try {
    const today = new Date();

    const startOfTodayUtc = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate()
      )
    );

    const endOfExpiringSoonUtc = new Date(
      startOfTodayUtc.getTime() + 7 * 86400000
    );

    const expiringSoonFilter = {
      expirationDate: {
        $gte: startOfTodayUtc,
        $lte: endOfExpiringSoonUtc,
      },
    };

    const [
      totalFoodProducts,
      expiredCount,
      expiringSoonCount,
      expiringSoonProducts,
    ] = await Promise.all([
      FoodItem.countDocuments(),

      FoodItem.countDocuments({
        expirationDate: { $lt: startOfTodayUtc },
      }),

      FoodItem.countDocuments(expiringSoonFilter),

      FoodItem.find(expiringSoonFilter)
        .sort({ expirationDate: 1, name: 1 })
        .limit(8),
    ]);

    res.json({
      totalFoodProducts,
      expiredCount,
      expiringSoonCount,
      expiringSoonProducts: expiringSoonProducts.map(
        serializeFoodItem
      ),
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not load food dashboard summary",
      error: error.message,
    });
  }
};

// CREATE FOOD ITEM (ADMIN)
const createFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.create(
      pickEditableFields(req.body)
    );

    res.status(201).json({
      message: "Food item added",
      foodItem: serializeFoodItem(item),
    });
  } catch (error) {
    const status =
      error.name === "ValidationError" ||
      error.name === "CastError"
        ? 400
        : 500;

    res.status(status).json({
      message: "Could not add food item",
      error: error.message,
    });
  }
};

// UPDATE FOOD ITEM (ADMIN)
const updateFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    Object.assign(item, pickEditableFields(req.body));

    await item.save();

    res.json({
      message: "Food item updated",
      foodItem: serializeFoodItem(item),
    });
  } catch (error) {
    const status =
      error.name === "ValidationError" ||
      error.name === "CastError"
        ? 400
        : 500;

    res.status(status).json({
      message: "Could not update food item",
      error: error.message,
    });
  }
};

// DELETE FOOD ITEM (ADMIN)
const deleteFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    res.json({
      message: "Food item deleted",
    });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      message: "Could not delete food item",
      error: error.message,
    });
  }
};

module.exports = {
  getFoodItems,
  getFoodDashboardSummary,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
};
