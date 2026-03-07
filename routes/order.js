const express = require("express");
const router = express.Router();

const orderController = require("../controllers/order");
const auth = require("../auth");

// Checkout
router.post("/checkout", auth.verify, orderController.checkout);

// Get logged in user's orders
router.get("/my-orders", auth.verify, orderController.getMyOrders);

// Get all orders (admin)
router.get("/all-orders", auth.verify, auth.verifyAdmin, orderController.getAllOrders);

module.exports = router;