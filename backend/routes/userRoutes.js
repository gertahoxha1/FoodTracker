const express = require("express");
const router = express.Router();
const {protect, adminOnly} = require("../middlewares/authMiddleware")
const {getUsers, getUserById} = require("../controllers/userController")

//user management routes
router.get("/", protect,adminOnly, getUsers)
router.get("/:id", protect, adminOnly, getUserById) //admin-only member detail lookup

module.exports = router
