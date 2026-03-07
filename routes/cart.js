const express = require("express");
const { verify } = require("../auth");
const cartController = require("../controllers/cart");

const router = express.Router();

// Retrieve authenticated user's cart
router.get("/get-cart", verify, cartController.getCart);

// Add a product to the cart
router.post("/add-to-cart", verify, cartController.addToCart);

// Update the cart
router.patch("/update-cart-quantity", verify, cartController.updateCartQuantity);

// Remove Item from Cart (per ProductId)
router.patch("/:id/remove-from-cart", verify, cartController.removeProductInCart);

// Clear cart
router.put("/clear-cart", verify, cartController.clearCart)


module.exports = router;