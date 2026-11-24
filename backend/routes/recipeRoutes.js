const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  setRecipeFavorite,
} = require("../controllers/recipeController");

const router = express.Router();

router.use(protect);
router.get("/", getRecipes);
router.post("/", createRecipe);
router.get("/:id", getRecipeById);
router.put("/:id", updateRecipe);
router.delete("/:id", deleteRecipe);
router.put("/:id/favorite", setRecipeFavorite);

module.exports = router;
