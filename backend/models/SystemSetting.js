const mongoose = require("mongoose");

const systemSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "global", unique: true, immutable: true },
    applicationName: { type: String, default: "FoodTracker", trim: true, maxlength: 80 },
    applicationDescription: {
      type: String,
      default: "Food management and food waste reduction application.",
      trim: true,
      maxlength: 300,
    },
    allowMemberRegistration: { type: Boolean, default: true },
    allowAdminInviteRegistration: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SystemSetting", systemSettingSchema);
