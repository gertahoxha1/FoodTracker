const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  getMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
} = require("../controllers/mealPlanController");

const router = express.Router();

router.use(protect);
router.get("/", getMealPlans);
router.post("/", createMealPlan);
router.put("/:id", updateMealPlan);
router.delete("/:id", deleteMealPlan);

module.exports = router;
