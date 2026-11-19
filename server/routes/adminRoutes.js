
const express = require("express");

const User = require("../models/User");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL CUSTOMERS
router.get(
  "/customers",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const customers = await User.find({
        role: "user"
      })
        .select(
          "_id usn email phone address role createdAt lastLogin"
        )
        .sort({ createdAt: -1 })
        .lean();

      res.json({
        totalCustomers: customers.length,
        customers
      });

    } catch (err) {
      res.status(500).json({
        message: "Unable to fetch customers.",
        error: err.message
      });
    }
  }
);

// GET INDIVIDUAL CUSTOMER
router.get(
  "/customers/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const customer = await User.findOne({
        _id: req.params.id,
        role: "user"
      })
        .select(
          "_id usn email phone address role createdAt lastLogin"
        )
        .lean();

      if (!customer) {
        return res.status(404).json({
          message: "Customer not found."
        });
      }

      res.json(customer);

    } catch (err) {
      res.status(500).json({
        message: "Unable to fetch customer details."
      });
    }
  }
);

module.exports = router;
