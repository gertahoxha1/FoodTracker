const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    actorName: { type: String, required: true, default: "System" },
    actorEmail: { type: String, default: "" },
    actorRole: { type: String, enum: ["superadmin", "admin", "member", "system"], default: "system" },
    action: { type: String, required: true, trim: true, index: true },
    targetType: { type: String, enum: ["admin", "member", "task", "system"], default: "system" },
    targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
    targetName: { type: String, default: "" },
    targetEmail: { type: String, default: "" },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("ActivityLog", activityLogSchema);
