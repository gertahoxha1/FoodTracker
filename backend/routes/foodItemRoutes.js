const express = require("express");
const { protect } = require("../middlewares/authMiddleware");

const {
  getFoodItems,
  getFoodDashboardSummary,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
} = require("../controllers/foodItemController");

const router = express.Router();
router.use(protect);

router.get("/dashboard-summary", getFoodDashboardSummary);
router.get("/", getFoodItems);
router.post("/", createFoodItem);
router.put("/:id", updateFoodItem);
router.delete("/:id", deleteFoodItem);

module.exports = router;
