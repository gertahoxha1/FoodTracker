
const FoodWasteRecord = require("../models/FoodWasteRecord");
const FoodItem = require("../models/FoodItem");

const parseDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00.000Z`);

  return date.toISOString().slice(0, 10) === value ? date : null;
};

const getPeriodStart = (period) => {
  const now = new Date();

  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (period === "week") {
    return new Date(today.getTime() - 6 * 86400000);
  }

  if (period === "month") {
    return new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)
    );
  }

  return null;
};

const buildBreakdown = (records, field) => {
  const counts = new Map();

  records.forEach((record) => {
    counts.set(
      record[field],
      (counts.get(record[field]) || 0) + 1
    );
  });

  return [...counts.entries()]
    .map(([label, count]) => ({
      [field]: label,
      count,
    }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        a[field].localeCompare(b[field])
    );
};

// Waste history and summaries are shared across accounts.
const getFoodWasteRecords = async (req, res) => {
  try {
    const period = req.query.period || "month";

    if (!["week", "month", "all"].includes(period)) {
      return res.status(400).json({
        message: "period must be week, month, or all",
      });
    }

    const start = getPeriodStart(period);

    const filter = {};

    if (start) {
      filter.discardedAt = { $gte: start };
    }

    const records = await FoodWasteRecord.find(filter).sort({
      discardedAt: -1,
      createdAt: -1,
    });

    const quantityByUnitMap = new Map();

    records.forEach((record) => {
      const key = record.unit.trim().toLowerCase();

      const current = quantityByUnitMap.get(key) || {
        unit: record.unit,
        quantity: 0,
      };

      current.quantity += record.quantity;

      quantityByUnitMap.set(key, current);
    });

    res.status(200).json({
      period,
      records,
      statistics: {
        totalRecords: records.length,
        reasonBreakdown: buildBreakdown(records, "reason"),
        categoryBreakdown: buildBreakdown(records, "category"),
        quantityByUnit: [...quantityByUnitMap.values()].sort(
          (a, b) => a.unit.localeCompare(b.unit)
        ),
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not load food waste records",
      error: error.message,
    });
  }
};

// CREATE FOOD WASTE RECORD (ADMIN)
const createFoodWasteRecord = async (req, res) => {
  let record;

  try {
    const discardedAt = parseDateOnly(req.body.discardedAt);

    if (!discardedAt) {
      return res.status(400).json({
        message: "discardedAt must be a valid YYYY-MM-DD date",
      });
    }

    const quantity = Number(req.body.quantity);

    if (!Number.isFinite(quantity) || quantity < 0.01) {
      return res.status(400).json({
        message: "quantity must be at least 0.01",
      });
    }

    let linkedItem = null;

    if (req.body.foodItemId) {
      linkedItem = await FoodItem.findById(req.body.foodItemId);

      if (!linkedItem) {
        return res.status(404).json({
          message: "Inventory item not found",
        });
      }

      if (quantity > linkedItem.quantity + 0.000001) {
        return res.status(400).json({
          message: "Discard quantity cannot exceed the inventory quantity",
        });
      }

      const remaining = linkedItem.quantity - quantity;

      if (remaining > 0 && remaining < 0.01) {
        return res.status(400).json({
          message:
            "Discard the full remaining amount or leave at least 0.01 in inventory",
        });
      }
    }

    record = await FoodWasteRecord.create({
      foodItem: linkedItem?._id || null,
      productName: linkedItem?.name || req.body.productName,
      category: linkedItem?.category || req.body.category,
      quantity,
      unit: linkedItem?.unit || req.body.unit,
      reason: req.body.reason,
      discardedAt,
      notes: req.body.notes || "",
      owner: req.user._id,
    });

    if (linkedItem) {
      const remaining = linkedItem.quantity - quantity;

      const updatedItem =
        remaining < 0.01
          ? await FoodItem.findOneAndDelete({
              _id: linkedItem._id,
              quantity: {
                $gte: quantity,
                $lte: quantity + 0.000001,
              },
            })
          : await FoodItem.findOneAndUpdate(
              {
                _id: linkedItem._id,
                quantity: { $gte: quantity + 0.01 },
              },
              { $inc: { quantity: -quantity } },
              { new: true }
            );

      if (!updatedItem) {
        await record.deleteOne();

        return res.status(409).json({
          message:
            "Inventory changed while recording waste. Refresh inventory and try again.",
        });
      }
    }

    res.status(201).json({
      message: "Food waste recorded",
      record,
    });
  } catch (error) {
    if (record) {
      await record.deleteOne().catch(() => {});
    }

    const status =
      error.name === "ValidationError" ||
      error.name === "CastError"
        ? 400
        : 500;

    res.status(status).json({
      message: "Could not record food waste",
      error: error.message,
    });
  }
};

module.exports = {
  getFoodWasteRecords,
  createFoodWasteRecord,
};
