const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect);

const STATUSES = ["Placed", "Processing", "Completed", "Cancelled"];
const makeOrderNumber = () =>
  "SM-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

// PLACE ORDER: turns the logged-in person's cart into a saved order
router.post("/", async (req, res) => {
  // Empty the cart first and keep the old items, so a double click can't create two orders
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $set: { items: [] } },
    { new: false }
  ).populate("items.product");

  const rawItems = (cart?.items || []).map((i) => ({
    product: i.product?._id ?? i.product,
    quantity: i.quantity,
  }));

  try {
    const lines = (cart?.items || []).filter((i) => i.product); // skip deleted products
    if (lines.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    const items = lines.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      category: i.product.category,
      image: i.product.image || "",
      price: i.product.price,
      quantity: i.quantity,
    }));

    // Stock was already reserved when each item was added to the cart.
    const order = await Order.create({
      orderNumber: makeOrderNumber(),
      user: req.user._id,
      items,
      totalItems: items.reduce((n, i) => n + i.quantity, 0),
      totalAmount: items.reduce((n, i) => n + i.price * i.quantity, 0),
    });
    res.status(201).json(order);
  } catch (err) {
    // Something failed after the cart was emptied: put the items back
    if (rawItems.length) await Cart.updateOne({ user: req.user._id }, { $set: { items: rawItems } });
    res.status(500).json({ message: err.message });
  }
});

// MY ORDERS
router.get("/my", async (req, res) => {
  try {
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ALL ORDERS: admin only
router.get("/", adminOnly, async (req, res) => {
  try {
    res.json(await Order.find().sort({ createdAt: -1 }).populate("user", "usn email"));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE STATUS: admin only (cancelling puts the stock back)
router.put("/:id/status", adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!mongoose.isValidObjectId(req.params.id) || !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid order or status." });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.status === "Cancelled") {
      return res.status(400).json({ message: "A cancelled order can't be changed." });
    }
    if (status === "Cancelled") {
      for (const i of order.items) {
        await Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } });
      }
    }
    order.status = status;
    await order.save();
    res.json(await order.populate("user", "usn email"));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;