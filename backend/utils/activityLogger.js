const ActivityLog = require("../models/ActivityLog");

const logActivity = async ({ actor, action, targetType = "system", targetId = null, targetName = "", targetEmail = "", summary }) => {
  try {
    await ActivityLog.create({
      actorId: actor?._id || null,
      actorName: actor?.name || "Public registration",
      actorEmail: actor?.email || "",
      actorRole: actor?.role || "system",
      action,
      targetType,
      targetId,
      targetName,
      targetEmail,
      summary,
    });
  } catch (error) {
    // Keep the original operation successful if writing an audit entry fails.
    console.error("Could not write activity log:", error.message);
  }
};

module.exports = logActivity;
