const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  getFoodWasteRecords,
  createFoodWasteRecord,
} = require("../controllers/foodWasteController");

const router = express.Router();

router.use(protect);
router.get("/", getFoodWasteRecords);
router.post("/", createFoodWasteRecord);

module.exports = router;
