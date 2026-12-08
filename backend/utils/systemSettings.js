const SystemSetting = require("../models/SystemSetting");

const DEFAULT_SYSTEM_SETTINGS = {
  applicationName: "FoodTracker",
  applicationDescription: "Food management and food waste reduction application.",
  allowMemberRegistration: true,
  allowAdminInviteRegistration: true,
  maintenanceMode: false,
};

const getSystemSettings = async () => {
  const settings = await SystemSetting.findOne({ key: "global" }).lean();
  return { ...DEFAULT_SYSTEM_SETTINGS, ...(settings || {}) };
};

const getOrCreateSystemSettings = async () => SystemSetting.findOneAndUpdate(
  { key: "global" },
  { $setOnInsert: { key: "global" } },
  { new: true, upsert: true, setDefaultsOnInsert: true },
);

module.exports = { DEFAULT_SYSTEM_SETTINGS, getSystemSettings, getOrCreateSystemSettings };
