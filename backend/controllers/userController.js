const Task = require("../models/Task");
const User = require("../models/User");
const logActivity = require("../utils/activityLogger");

const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "member", isDeleted: { $ne: true } }).select("-password");

    //task count to each user
    const usersWithTaskCount = await Promise.all(
      users.map(async (user) => {
        const pendingTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "Pending",
        });
        const inProgressTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "In Progress",
        });
        const completedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "Completed",
        });

        return {
          ...user._doc, //include all existing user data
          pendingTasks,
          inProgressTasks,
          completedTasks,
        };
      })
    );

    res.json(usersWithTaskCount);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "member", isDeleted: { $ne: true } }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const deleteMember = async (req, res) => {
  try {
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, role: "member", isDeleted: { $ne: true } },
      { $set: { isDeleted: true, isActive: false, deletedAt: new Date(), deletedBy: req.user._id } },
      { new: true },
    );
    if (!member) return res.status(404).json({ message: "Member account not found" });
    await logActivity({ actor: req.user, action: "member.deleted", targetType: "member", targetId: member._id, targetName: member.name, targetEmail: member.email, summary: `Deleted member account for ${member.name}.` });
    res.json({ message: "Member account deleted and can be restored by a superadmin" });
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: "Could not delete member account", error: error.message });
  }
};

module.exports = { getUsers, getUserById, deleteMember };
