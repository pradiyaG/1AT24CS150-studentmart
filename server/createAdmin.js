// Usage:  node createAdmin.js admin@studentmart.com Admin@123
// Creates the admin, OR turns an existing account into an admin and resets its password.
require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");

(async () => {
  const email = (process.argv[2] || "admin@studentmart.com").toLowerCase();
  const password = process.argv[3] || "Admin@123";

  await connectDB();
  const hashed = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = "admin";
    existing.password = hashed;
    await existing.save();
    console.log(`${email} is now an admin. Password set to: ${password}`);
  } else {
    await User.create({ usn: "ADMIN001", email, password: hashed, role: "admin" });
    console.log(`Admin created: ${email} / ${password}`);
  }
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
