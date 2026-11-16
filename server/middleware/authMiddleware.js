const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Any logged-in person (admin or user)
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized. Please log in." });
    }
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Account no longer exists." });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please log in again." });
  }
};

// Admin only: add / edit / delete products
const adminOnly = (req, res, next) => {
  if (req.user?.role === "admin") return next();
  res.status(403).json({ message: "Only admins can do this." });
};

// Normal users only: shopping cart
const userOnly = (req, res, next) => {
  if (req.user?.role === "user") return next();
  res.status(403).json({ message: "The cart is available to student accounts only." });
};

module.exports = { protect, adminOnly, userOnly };
