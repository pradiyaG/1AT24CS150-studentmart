const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect); // everything below needs a login

// Only these fields can be written (blocks mass-assignment)
const pick = (b) => ({
  name: b.name,
  category: b.category,
  price: Number(b.price),
  stock: Number(b.stock),
  description: b.description,
  image: b.image || "",
});

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id)
    ? next()
    : res.status(400).json({ message: "Invalid product id." });

// VIEW all: admin + user
router.get("/", async (req, res) => {
  try {
    res.json(await Product.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// VIEW one: admin + user
router.get("/:id", validId, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD: admin only
router.post("/", adminOnly, async (req, res) => {
  try {
    res.status(201).json(await Product.create(pick(req.body)));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// MODIFY: admin only
router.put("/:id", adminOnly, validId, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// REMOVE: admin only
router.delete("/:id", adminOnly, validId, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product removed." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
