const express = require("express");
const { protect, superadminOnly } = require("../middlewares/authMiddleware");
const {
  getAdmins,
  getOverview,
  getSystemReports,
  getActivityLogs,
  getSettings,
  updateSettings,
  createAdmin,
  updateAdmin,
  setAdminActive,
  deleteAdmin,
} = require("../controllers/superadminController");

const router = express.Router();

router.use(protect, superadminOnly);
router.get("/overview", getOverview);
router.get("/reports", getSystemReports);
router.get("/activity-logs", getActivityLogs);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);
router.get("/admins", getAdmins);
router.post("/admins", createAdmin);
router.put("/admins/:id", updateAdmin);
router.put("/admins/:id/status", setAdminActive);
router.delete("/admins/:id", deleteAdmin);

module.exports = router;
