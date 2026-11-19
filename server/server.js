
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
  })
);

app.use(express.json());

// Existing routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/ProductRoutes"));
app.use("/api/cart", require("./routes/CartRoutes"));
app.use("/api/orders", require("./routes/OrderRoutes"));

// NEW ADMIN ROUTE
app.use("/api/admin", require("./routes/adminRoutes"));

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
