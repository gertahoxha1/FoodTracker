const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const readline = require("readline/promises");
const { stdin, stdout } = require("process");
const User = require("../models/User");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const promoteExistingAccount = async () => {
  const email = process.argv[2]?.trim();
  if (!email) {
    throw new Error("Provide the email of an existing account: npm run promote:superadmin -- person@example.com");
  }
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing from backend/.env");

  try {
    await mongoose.connect(process.env.MONGO_URI);
  } catch {
    throw new Error("Could not connect to MongoDB. Check MONGO_URI in backend/.env and confirm the database is available.");
  }
  console.log(`Connected to database: ${mongoose.connection.name}`);
  const user = await User.findOne({ email: { $regex: `^\\s*${escapeRegex(email)}\\s*$`, $options: "i" } });
  if (!user) {
    const accountCount = await User.countDocuments();
    throw new Error(`No account matched that email in database "${mongoose.connection.name}" (${accountCount} user account(s) found). Check the email and confirm this is the database FoodTracker uses.`);
  }
  if (user.isActive === false) throw new Error("The account is inactive. Activate it before promotion.");
  if (user.role === "superadmin") {
    console.log("This account is already a superadmin; no changes were made.");
    return;
  }

  const terminal = readline.createInterface({ input: stdin, output: stdout });
  try {
    const confirmation = await terminal.question(`Type ${user.email} to confirm promotion: `);
    if (confirmation.trim().toLowerCase() !== user.email.toLowerCase()) {
      throw new Error("Confirmation did not match; no changes were made");
    }
  } finally {
    terminal.close();
  }

  user.role = "superadmin";
  await user.save();
  console.log("Existing account promoted to superadmin. Its email, password, and other profile data were preserved.");
};

promoteExistingAccount()
  .catch((error) => {
    console.error(`Could not promote account: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
