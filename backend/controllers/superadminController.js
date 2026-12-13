const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const FoodItem = require("../models/FoodItem");
const Recipe = require("../models/Recipe");
const FoodWasteRecord = require("../models/FoodWasteRecord");
const ActivityLog = require("../models/ActivityLog");
const logActivity = require("../utils/activityLogger");
const { getOrCreateSystemSettings } = require("../utils/systemSettings");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const emailAlreadyExists = (email, excludingId) => {
  const query = { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } };
  if (excludingId) query._id = { $ne: excludingId };
  return User.exists(query);
};

const parseProfileImage = (body) => {
  if (!Object.hasOwn(body, "profileImageUrl")) return { present: false, value: null };
  if (body.profileImageUrl !== null && typeof body.profileImageUrl !== "string") {
    return { error: "profileImageUrl must be a URL string or null" };
  }
  const value = typeof body.profileImageUrl === "string" ? body.profileImageUrl.trim() : "";
  if (value.length > 2048) return { error: "profileImageUrl is too long" };
  return { present: true, value: value || null };
};

const publicAdmin = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  profileImageUrl: user.profileImageUrl,
  role: "admin",
  isActive: user.isActive !== false,
  createdAt: user.createdAt,
});

const publicMember = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  profileImageUrl: user.profileImageUrl,
  role: "member",
  isActive: user.isActive !== false && user.isDeleted !== true,
  isDeleted: user.isDeleted === true,
  deletedAt: user.deletedAt || null,
  createdAt: user.createdAt,
});

const getRegistrationSeries = async () => {
  const now = new Date();
  const firstMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const registrations = await User.aggregate([
    { $match: { createdAt: { $gte: firstMonth }, role: { $in: ["superadmin", "admin", "member"] } } },
    {
      $group: {
        _id: {
          month: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "UTC" } },
          role: "$role",
        },
        count: { $sum: 1 },
      },
    },
  ]);
  const totalsByMonth = new Map();
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    const key = date.toISOString().slice(0, 7);
    totalsByMonth.set(key, {
      month: key,
      label: date.toLocaleDateString("en", { month: "short", year: "2-digit", timeZone: "UTC" }),
      admins: 0,
      members: 0,
      superadmins: 0,
    });
  }
  registrations.forEach(({ _id, count }) => {
    const month = totalsByMonth.get(_id.month);
    if (month && Object.hasOwn(month, `${_id.role}s`)) month[`${_id.role}s`] = count;
  });
  return [...totalsByMonth.values()];
};

const getUserDistribution = async () => {
  const counts = await User.aggregate([
    { $match: { isDeleted: { $ne: true } } },
    { $group: { _id: "$role", count: { $sum: 1 } } },
  ]);
  const countByRole = new Map(counts.map((entry) => [entry._id, entry.count]));
  return [
    { role: "Admins", count: countByRole.get("admin") || 0 },
    { role: "Members", count: countByRole.get("member") || 0 },
    { role: "Superadmins", count: countByRole.get("superadmin") || 0 },
  ];
};

const getApplicationStatistics = async () => {
  const [totalUsers, totalAdmins, totalMembers, totalSuperadmins, activeAdmins, inactiveAdmins, totalFoodItems, totalRecipes] = await Promise.all([
    User.countDocuments({ isDeleted: { $ne: true } }),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ role: "member", isDeleted: { $ne: true } }),
    User.countDocuments({ role: "superadmin" }),
    User.countDocuments({ role: "admin", isActive: { $ne: false } }),
    User.countDocuments({ role: "admin", isActive: false }),
    FoodItem.countDocuments(),
    Recipe.countDocuments(),
  ]);
  return { totalUsers, totalAdmins, totalMembers, totalSuperadmins, activeAdmins, inactiveAdmins, totalFoodItems, totalRecipes };
};

const getOverview = async (_req, res) => {
  try {
    const [statistics, registrationStats, roleDistribution, recentAdmins, recentMembers, recentActivity] = await Promise.all([
      getApplicationStatistics(),
      getRegistrationSeries(),
      getUserDistribution(),
      User.find({ role: "admin" }).select("name email isActive createdAt").sort({ createdAt: -1 }).limit(5).lean(),
      User.find({ role: "member", isDeleted: { $ne: true } }).select("name email createdAt").sort({ createdAt: -1 }).limit(5).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(6).lean(),
    ]);
    res.json({ statistics, registrationStats, roleDistribution, recentAdmins, recentMembers, recentActivity });
  } catch (error) {
    res.status(500).json({ message: "Could not load Superadmin dashboard", error: error.message });
  }
};

const getSystemReports = async (_req, res) => {
  try {
    const [statistics, registrationStats, roleDistribution, wasteTotal, wasteByReason, wasteByCategory, wasteQuantityByUnit] = await Promise.all([
      getApplicationStatistics(),
      getRegistrationSeries(),
      getUserDistribution(),
      FoodWasteRecord.countDocuments(),
      FoodWasteRecord.aggregate([{ $group: { _id: "$reason", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      FoodWasteRecord.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      FoodWasteRecord.aggregate([
        { $group: { _id: { $toLower: { $trim: { input: "$unit" } } }, unit: { $first: "$unit" }, quantity: { $sum: "$quantity" }, records: { $sum: 1 } } },
        { $sort: { unit: 1 } },
      ]),
    ]);
    res.json({
      statistics: { ...statistics, totalWasteRecords: wasteTotal },
      registrationStats,
      roleDistribution,
      waste: {
        byReason: wasteByReason.map(({ _id, ...entry }) => ({ reason: _id || "Other", ...entry })),
        byCategory: wasteByCategory.map(({ _id, ...entry }) => ({ category: _id || "Other", ...entry })),
        quantityByUnit: wasteQuantityByUnit.map(({ _id, ...entry }) => ({ unitKey: _id, ...entry })),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load system reports", error: error.message });
  }
};

const getActivityLogs = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
    const filter = {};
    if (req.query.action) filter.action = req.query.action;
    if (["superadmin", "admin", "member", "system"].includes(req.query.actorRole)) filter.actorRole = req.query.actorRole;
    if (req.query.search) {
      const safeSearch = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["actorName", "actorEmail", "action", "targetName", "targetEmail", "summary"].map((field) => ({ [field]: { $regex: safeSearch, $options: "i" } }));
    }
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from && !Number.isNaN(Date.parse(req.query.from))) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to && !Number.isNaN(Date.parse(req.query.to))) {
        const to = new Date(req.query.to);
        to.setUTCHours(23, 59, 59, 999);
        filter.createdAt.$lte = to;
      }
      if (!Object.keys(filter.createdAt).length) delete filter.createdAt;
    }
    const [activityLogs, total] = await Promise.all([
      ActivityLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      ActivityLog.countDocuments(filter),
    ]);
    res.json({ activityLogs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: "Could not load activity logs", error: error.message });
  }
};

const getSettings = async (_req, res) => {
  try {
    const settings = await getOrCreateSystemSettings();
    res.json({ settings });
  } catch (error) {
    res.status(500).json({ message: "Could not load system settings", error: error.message });
  }
};

const updateSettings = async (req, res) => {
  try {
    const settings = await getOrCreateSystemSettings();
    const stringFields = ["applicationName", "applicationDescription"];
    const booleanFields = ["allowMemberRegistration", "allowAdminInviteRegistration", "maintenanceMode"];
    for (const field of stringFields) {
      if (Object.hasOwn(req.body, field)) {
        if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
          return res.status(400).json({ message: `${field} cannot be empty` });
        }
        settings[field] = req.body[field].trim();
      }
    }
    for (const field of booleanFields) {
      if (Object.hasOwn(req.body, field)) {
        if (typeof req.body[field] !== "boolean") return res.status(400).json({ message: `${field} must be true or false` });
        settings[field] = req.body[field];
      }
    }
    settings.updatedBy = req.user._id;
    await settings.save();
    await logActivity({ actor: req.user, action: "system.settings.updated", targetType: "system", targetName: "System settings", summary: "Updated system settings." });
    res.json({ message: "System settings saved", settings });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: "Could not save system settings", error: error.message });
  }
};

const getAdmins = async (req, res) => {
  try {
    const filter = { role: "admin" };
    const search = String(req.query.search || "").trim().slice(0, 100);
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ name: { $regex: safeSearch, $options: "i" } }, { email: { $regex: safeSearch, $options: "i" } }];
    }
    if (req.query.status === "active") filter.isActive = { $ne: false };
    if (req.query.status === "inactive") filter.isActive = false;
    const admins = await User.find(filter).select("-password").sort({ createdAt: -1, name: 1 }).lean();
    res.json({ admins: admins.map(publicAdmin), total: admins.length });
  } catch (error) {
    res.status(500).json({ message: "Could not load admin accounts", error: error.message });
  }
};

const createAdmin = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const profileImage = parseProfileImage(req.body);
    if (profileImage.error) return res.status(400).json({ message: profileImage.error });
    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email, and password are required" });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }
    if (await emailAlreadyExists(email)) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await User.create({ name, email, password: hashedPassword, role: "admin", isActive: true, profileImageUrl: profileImage.value });
    await logActivity({ actor: req.user, action: "admin.created", targetType: "admin", targetId: admin._id, targetName: admin.name, targetEmail: admin.email, summary: `Created admin account for ${admin.name}.` });
    res.status(201).json({ message: "Admin account created", admin: publicAdmin(admin) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not create admin account", error: error.message });
  }
};

const updateAdmin = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid admin ID" });
    }
    const admin = await User.findOne({ _id: req.params.id, role: "admin" });
    if (!admin) return res.status(404).json({ message: "Admin account not found" });

    const profileImage = parseProfileImage(req.body);
    if (profileImage.error) return res.status(400).json({ message: profileImage.error });

    if (Object.hasOwn(req.body, "name")) {
      if (typeof req.body.name !== "string" || !req.body.name.trim()) {
        return res.status(400).json({ message: "name cannot be empty" });
      }
      admin.name = req.body.name.trim();
    }
    if (Object.hasOwn(req.body, "email")) {
      if (typeof req.body.email !== "string" || !/^\S+@\S+\.\S+$/.test(req.body.email.trim())) {
        return res.status(400).json({ message: "Enter a valid email address" });
      }
      const email = req.body.email.trim().toLowerCase();
      if (await emailAlreadyExists(email, admin._id)) {
        return res.status(409).json({ message: "An account with this email already exists" });
      }
      admin.email = email;
    }
    if (Object.hasOwn(req.body, "password") && req.body.password) {
      if (typeof req.body.password !== "string" || req.body.password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }
      admin.password = await bcrypt.hash(req.body.password, 10);
    }
    if (profileImage.present) admin.profileImageUrl = profileImage.value;

    await admin.save();
    await logActivity({ actor: req.user, action: "admin.updated", targetType: "admin", targetId: admin._id, targetName: admin.name, targetEmail: admin.email, summary: `Updated admin account for ${admin.name}.` });
    res.json({ message: "Admin account updated", admin: publicAdmin(admin) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update admin account", error: error.message });
  }
};

const setAdminActive = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid admin ID" });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(403).json({ message: "A superadmin cannot deactivate their own account" });
    }
    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }
    const admin = await User.findOneAndUpdate(
      { _id: req.params.id, role: "admin" },
      { $set: { isActive: req.body.isActive } },
      { new: true, runValidators: true },
    );
    if (!admin) return res.status(404).json({ message: "Admin account not found" });
    await logActivity({ actor: req.user, action: req.body.isActive ? "admin.activated" : "admin.deactivated", targetType: "admin", targetId: admin._id, targetName: admin.name, targetEmail: admin.email, summary: `${req.body.isActive ? "Activated" : "Deactivated"} admin account for ${admin.name}.` });
    res.json({ message: req.body.isActive ? "Admin account activated" : "Admin account deactivated", admin: publicAdmin(admin) });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ message: "Could not update admin status", error: error.message });
  }
};

const deleteAdmin = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid admin ID" });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(403).json({ message: "A superadmin cannot delete their own account" });
    }
    const admin = await User.findOneAndDelete({ _id: req.params.id, role: "admin" });
    if (!admin) return res.status(404).json({ message: "Admin account not found" });
    await logActivity({ actor: req.user, action: "admin.deleted", targetType: "admin", targetId: admin._id, targetName: admin.name, targetEmail: admin.email, summary: `Deleted admin account for ${admin.name}.` });
    res.json({ message: "Admin account deleted" });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({ message: "Could not delete admin account", error: error.message });
  }
};

const getMembers = async (req, res) => {
  try {
    const filter = { role: "member" };
    const search = String(req.query.search || "").trim().slice(0, 100);
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ name: { $regex: safeSearch, $options: "i" } }, { email: { $regex: safeSearch, $options: "i" } }];
    }
    if (req.query.status === "deleted") filter.isDeleted = true;
    else if (req.query.status === "inactive") {
      filter.isDeleted = { $ne: true };
      filter.isActive = false;
    } else if (req.query.status === "active") {
      filter.isDeleted = { $ne: true };
      filter.isActive = { $ne: false };
    }
    const members = await User.find(filter).select("-password").sort({ createdAt: -1, name: 1 }).lean();
    res.json({ members: members.map(publicMember), total: members.length });
  } catch (error) {
    res.status(500).json({ message: "Could not load member accounts", error: error.message });
  }
};

const createMember = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const profileImage = parseProfileImage(req.body);
    if (profileImage.error) return res.status(400).json({ message: profileImage.error });
    if (!name || !email || !password) return res.status(400).json({ message: "name, email, and password are required" });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (await emailAlreadyExists(email)) return res.status(409).json({ message: "An account with this email already exists. Restore it if it was previously deleted." });

    const member = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: "member", isActive: true, profileImageUrl: profileImage.value });
    await logActivity({ actor: req.user, action: "member.created", targetType: "member", targetId: member._id, targetName: member.name, targetEmail: member.email, summary: `Created member account for ${member.name}.` });
    res.status(201).json({ message: "Member account created", member: publicMember(member) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not create member account", error: error.message });
  }
};

const updateMember = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid member ID" });
    const member = await User.findOne({ _id: req.params.id, role: "member", isDeleted: { $ne: true } });
    if (!member) return res.status(404).json({ message: "Member account not found" });
    const profileImage = parseProfileImage(req.body);
    if (profileImage.error) return res.status(400).json({ message: profileImage.error });
    if (Object.hasOwn(req.body, "name")) {
      if (typeof req.body.name !== "string" || !req.body.name.trim()) return res.status(400).json({ message: "name cannot be empty" });
      member.name = req.body.name.trim();
    }
    if (Object.hasOwn(req.body, "email")) {
      if (typeof req.body.email !== "string" || !/^\S+@\S+\.\S+$/.test(req.body.email.trim())) return res.status(400).json({ message: "Enter a valid email address" });
      const email = req.body.email.trim().toLowerCase();
      if (await emailAlreadyExists(email, member._id)) return res.status(409).json({ message: "An account with this email already exists" });
      member.email = email;
    }
    if (Object.hasOwn(req.body, "password") && req.body.password) {
      if (typeof req.body.password !== "string" || req.body.password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
      member.password = await bcrypt.hash(req.body.password, 10);
    }
    if (profileImage.present) member.profileImageUrl = profileImage.value;
    await member.save();
    await logActivity({ actor: req.user, action: "member.updated", targetType: "member", targetId: member._id, targetName: member.name, targetEmail: member.email, summary: `Updated member account for ${member.name}.` });
    res.json({ message: "Member account updated", member: publicMember(member) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update member account", error: error.message });
  }
};

const setMemberActive = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid member ID" });
    if (typeof req.body.isActive !== "boolean") return res.status(400).json({ message: "isActive must be true or false" });
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, role: "member", isDeleted: { $ne: true } },
      { $set: { isActive: req.body.isActive } },
      { new: true, runValidators: true },
    );
    if (!member) return res.status(404).json({ message: "Member account not found" });
    await logActivity({ actor: req.user, action: req.body.isActive ? "member.activated" : "member.deactivated", targetType: "member", targetId: member._id, targetName: member.name, targetEmail: member.email, summary: `${req.body.isActive ? "Activated" : "Deactivated"} member account for ${member.name}.` });
    res.json({ message: req.body.isActive ? "Member account activated" : "Member account deactivated", member: publicMember(member) });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not update member status", error: error.message });
  }
};

const restoreMember = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid member ID" });
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, role: "member", isDeleted: true },
      { $set: { isDeleted: false, isActive: true, deletedAt: null, deletedBy: null } },
      { new: true, runValidators: true },
    );
    if (!member) return res.status(404).json({ message: "Deleted member account not found" });
    await logActivity({ actor: req.user, action: "member.restored", targetType: "member", targetId: member._id, targetName: member.name, targetEmail: member.email, summary: `Restored member account for ${member.name}.` });
    res.json({ message: "Member account restored. Their existing password and data are unchanged.", member: publicMember(member) });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not restore member account", error: error.message });
  }
};

const deleteMember = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid member ID" });
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, role: "member", isDeleted: { $ne: true } },
      { $set: { isDeleted: true, isActive: false, deletedAt: new Date(), deletedBy: req.user._id } },
      { new: true },
    );
    if (!member) return res.status(404).json({ message: "Member account not found" });
    await logActivity({ actor: req.user, action: "member.deleted", targetType: "member", targetId: member._id, targetName: member.name, targetEmail: member.email, summary: `Soft-deleted member account for ${member.name}.` });
    res.json({ message: "Member account removed and can be restored later" });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not remove member account", error: error.message });
  }
};

module.exports = { getOverview, getSystemReports, getActivityLogs, getSettings, updateSettings, getAdmins, createAdmin, updateAdmin, setAdminActive, deleteAdmin, getMembers, createMember, updateMember, setMemberActive, restoreMember, deleteMember };
