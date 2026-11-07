const express = require("express");
const {protect, adminOnly} = require("../middlewares/authMiddleware")
const {getDashboardData, getUserDashboardData, getTaskById, getTasks, createTask, updateTask, deleteTask, updateTaskCheckList, updateTaskStatus} = require ("../controllers/taskController")


const router = express.Router()

//task management routes
router.get("/dashboard-data", protect, getDashboardData)
router.get("/user-dashboard-data", protect, getUserDashboardData)
router.get("/", protect, getTasks)
router.get("/:id", protect, getTaskById)
router.post("/", protect, adminOnly, createTask)
router.post("/:id", protect, updateTask)
router.delete("/:id", protect, adminOnly, deleteTask)
router.put("/:id/status", protect, updateTaskStatus)
router.put("/:id/todo", protect, updateTaskCheckList)

module.exports = router;


