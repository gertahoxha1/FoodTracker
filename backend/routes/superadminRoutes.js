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
  getMembers,
  createMember,
  updateMember,
  setMemberActive,
  restoreMember,
  deleteMember,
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
router.get("/members", getMembers);
router.post("/members", createMember);
router.put("/members/:id", updateMember);
router.put("/members/:id/status", setMemberActive);
router.put("/members/:id/restore", restoreMember);
router.delete("/members/:id", deleteMember);

module.exports = router;
