const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  getShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  deleteShoppingListItem,
  generateShoppingList,
} = require("../controllers/shoppingListController");

const router = express.Router();

router.use(protect);
router.get("/", getShoppingList);
router.post("/", addShoppingListItem);
router.post("/generate", generateShoppingList);
router.put("/:id", updateShoppingListItem);
router.delete("/:id", deleteShoppingListItem);

module.exports = router;
