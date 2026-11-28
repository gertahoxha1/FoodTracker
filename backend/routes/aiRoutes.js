const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { getRecipeRecommendations } = require("../controllers/aiController");

const router = express.Router();

router.use(protect);
router.post("/recipe-recommendations", getRecipeRecommendations);

module.exports = router;
