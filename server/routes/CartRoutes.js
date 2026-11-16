const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect); // cart = any logged-in person (admin or user)

// Stock is reserved when an item goes in the cart and given back when it comes out.
const reserve = (id, qty) =>
  Product.findOneAndUpdate({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } });
const release = (id, qty) => Product.updateOne({ _id: id }, { $inc: { stock: qty } });

const shape = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  const items = (cart?.items || [])
    .filter((i) => i.product) // skip products an admin has deleted
    .map((i) => ({ product: i.product, quantity: i.quantity }));
  return { items };
};

const getOrCreate = async (userId) =>
  (await Cart.findOne({ user: userId })) || new Cart({ user: userId, items: [] });

const checkId = (id) => mongoose.isValidObjectId(id);

router.get("/", async (req, res) => {
  try {
    res.json(await shape(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/add", async (req, res) => {
  try {
    const { productId } = req.body;
    const qty = Math.max(1, parseInt(req.body.quantity, 10) || 1);
    if (!checkId(productId)) return res.status(400).json({ message: "Invalid product." });

    if (!(await reserve(productId, qty))) {
      return res.status(400).json({ message: "Not enough stock available." });
    }
    const cart = await getOrCreate(req.user._id);
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (item) item.quantity += qty;
    else cart.items.push({ product: productId, quantity: qty });
    await cart.save();
    res.json(await shape(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/update", async (req, res) => {
  try {
    const { productId } = req.body;
    const quantity = parseInt(req.body.quantity, 10);
    if (!checkId(productId) || !(quantity >= 1)) {
      return res.status(400).json({ message: "Invalid quantity." });
    }
    const cart = await getOrCreate(req.user._id);
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) return res.status(404).json({ message: "Item is not in your cart." });

    const diff = quantity - item.quantity;
    if (diff > 0 && !(await reserve(productId, diff))) {
      return res.status(400).json({ message: "Not enough stock available." });
    }
    if (diff < 0) await release(productId, -diff);
    item.quantity = quantity;
    await cart.save();
    res.json(await shape(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/remove/:productId", async (req, res) => {
  try {
    const cart = await getOrCreate(req.user._id);
    const item = cart.items.find((i) => i.product.toString() === req.params.productId);
    if (item) {
      await release(item.product, item.quantity);
      cart.items = cart.items.filter((i) => i !== item);
      await cart.save();
    }
    res.json(await shape(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/clear", async (req, res) => {
  try {
    const cart = await getOrCreate(req.user._id);
    for (const i of cart.items) await release(i.product, i.quantity);
    cart.items = [];
    await cart.save();
    res.json({ items: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;