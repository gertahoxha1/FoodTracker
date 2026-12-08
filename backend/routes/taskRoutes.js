const express = require("express");
const {protect, adminOnly, adminOrMember, memberOnly} = require("../middlewares/authMiddleware")
const {getDashboardData, getUserDashboardData, getTaskById, getTasks, createTask, updateTask, deleteTask, updateTaskCheckList, updateTaskStatus} = require ("../controllers/taskController")

const router = express.Router()

//task management routes
router.get("/dashboard-data", protect, adminOnly, getDashboardData)
router.get("/user-dashboard-data", protect, memberOnly, getUserDashboardData)
router.get("/", protect, adminOrMember, getTasks)
router.get("/:id", protect, adminOrMember, getTaskById)
router.post("/", protect, adminOnly, createTask)
router.put("/:id", protect, adminOnly, updateTask)
router.delete("/:id", protect, adminOnly, deleteTask)
router.put("/:id/status", protect, adminOrMember, updateTaskStatus)
router.put("/:id/todo", protect, adminOrMember, updateTaskCheckList)

module.exports = router;

