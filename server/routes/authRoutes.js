
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const sign = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// Check whether password is already bcrypt hashed
const isHash = (v) => /^\$2[aby]\$/.test(v || "");

const checkPassword = async (plain, stored) =>
  isHash(stored)
    ? bcrypt.compare(plain, stored)
    : plain === stored;

// Safe user details
const publicUser = (u) => ({
  id: u._id,
  usn: u.usn,
  email: u.email,
  phone: u.phone || "",
  address: u.address || "",
  role: u.role,
  createdAt: u.createdAt,
  lastLogin: u.lastLogin || null
});

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { usn, email, password } = req.body;

    if (!usn || !email || !password) {
      return res.status(400).json({
        message: "USN, email and password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters."
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const exists = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { usn: usn.trim() }
      ]
    });

    if (exists) {
      return res.status(400).json({
        message: "That USN or email is already registered."
      });
    }

    const user = await User.create({
      usn: usn.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: "user"
    });

    res.status(201).json({
      token: sign(user),
      user: publicUser(user)
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({
      email: (email || "").toLowerCase().trim()
    });

    if (
      !user ||
      !(await checkPassword(password || "", user.password))
    ) {
      return res.status(400).json({
        message: "Invalid email or password."
      });
    }

    if (role && role !== user.role) {
      return res.status(403).json({
        message:
          role === "admin"
            ? "This account is not an admin account."
            : "This is an admin account. Use the Admin tab to sign in."
      });
    }

    // Upgrade old plain-text passwords
    if (!isHash(user.password)) {
      user.password = await bcrypt.hash(password, 10);
    }

    // UPDATE LAST LOGIN
    user.lastLogin = new Date();

    await user.save();

    res.json({
      token: sign(user),
      user: publicUser(user)
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

// CURRENT USER
router.get("/me", protect, (req, res) => {
  res.json(publicUser(req.user));
});

// UPDATE PROFILE
router.put("/profile", protect, async (req, res) => {
  try {
    const { usn, email, phone, address } = req.body;

    if (!usn || !email) {
      return res.status(400).json({
        message: "USN and email are required."
      });
    }

    const clash = await User.findOne({
      _id: { $ne: req.user._id },
      $or: [
        { email: email.toLowerCase() },
        { usn }
      ]
    });

    if (clash) {
      return res.status(400).json({
        message: "That USN or email is already in use."
      });
    }

    const user = await User.findById(req.user._id);

    user.usn = usn;
    user.email = email.toLowerCase();
    user.phone = phone || "";
    user.address = address || "";

    await user.save();

    res.json(publicUser(user));

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

// CHANGE PASSWORD
router.put("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters."
      });
    }

    const user = await User.findById(req.user._id);

    if (
      !(await checkPassword(
        currentPassword || "",
        user.password
      ))
    ) {
      return res.status(400).json({
        message: "Current password is incorrect."
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    res.json({
      message: "Password updated."
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

module.exports = router;
