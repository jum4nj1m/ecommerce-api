const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { errorHandler } = require("../auth");

// Finds the cart belonging to the logged-in user
module.exports.getCart = (req, res) => {
    // req.user.id is populated by your auth middleware (e.g., verify)
    return Cart.findOne({ userId: req.user.id })
        .then(result => {
            if (!result) {
                return res.status(404).send({ 
                	message: "No cart found for this user." 
                });
            }
            return res.status(200).send({ cart: result });
        })
        .catch(err => errorHandler(err, req, res));
};

// Handles new and existing cart 
module.exports.addToCart = (req, res) => {
    const userId = req.user.id;
    const { productId, quantity, price } = req.body;
    const subtotal = req.body.subtotal

    // Look for an existing cart
    Cart.findOne({ userId: userId })
        .then(cart => {
            if (cart) {
                // If cart exists, push the new item to the array
                cart.cartItems.push({ productId, quantity, subtotal });
                return cart.save();
            } else {
                // If no cart exists, create a new one
                const newCart = new Cart({
                    userId: userId,
                    cartItems: [{ productId, quantity, subtotal }]
                });
                return newCart.save();
            }
        })
        .then(result => res.status(201).send({ 
        	message: "Item added to cart successfully", 
        	cart: result 
        }))
        .catch(err => errorHandler(err, req, res));
};


module.exports.updateCartQuantity = (req, res) => {
    const userId = req.user.id;
    const { productId, newQuantity } = req.body;

    // Validate quantity
    if (newQuantity <= 0) {
        return res.status(400).send({ message: "Quantity must be greater than 0." });
    }

    // Find the cart first
    Cart.findOne({ userId: userId })
        .then(cart => {
            if (!cart) {
                return res.status(404).send({ message: "Cart not found." });
            }

            // Find the specific item in the array
            const itemIndex = cart.cartItems.findIndex(
                item => item.productId.toString() === productId.toString()
            );

            if (itemIndex === -1) {
                return res.status(404).send({ message: "Item not found in your cart." });
            }

            // Get product price from the Product collection
            return Product.findById(productId).then(product => {
                if (!product) {
                    return res.status(404).send({ message: "Product not found." });
                }

                const unitPrice = product.price;

                // Update the specific item's quantity and subtotal
                cart.cartItems[itemIndex].quantity = newQuantity;
                cart.cartItems[itemIndex].subtotal = newQuantity * unitPrice;

                // Recalculate the total price for the entire cart
                cart.totalPrice = cart.cartItems.reduce(
                    (sum, item) => sum + item.subtotal, 0
                );

                return cart.save();
            });
        })
        .then(updatedCart => {
            res.status(200).send({
                message: "Item quantity updated successfully",
                updatedCart: updatedCart
            });
        })
        .catch(err => errorHandler(err, req, res));
};


module.exports.removeProductInCart = (req, res) => {
	const userId = req.user.id;
    const productId = req.params.id;

    Cart.findOne({ userId: userId })
    	.then(cart => {
            if (!cart) {
                return res.status(404).send({ message: "Cart not found." });
            }

            const itemIndex = cart.cartItems.findIndex(
                item => item.productId.toString() === productId.toString()
            );

            if (itemIndex === -1) {
                return res.status(404).send({ message: "Item not found in cart" });
            }

            // Remove the item from the Cart
            cart.cartItems.splice(itemIndex, 1);

            // Recalculate the total price for the entire cart
            cart.totalPrice = cart.cartItems.reduce(
                (sum, item) => sum + item.subtotal, 0
            );

            return cart.save();
        })

		.then(updatedCart => {
            res.status(200).send({
                message: "Item removed from cart successfully",
                updatedCart: updatedCart
            });
        })
        .catch(err => errorHandler(err, req, res));
};
    

module.exports.clearCart = (req, res) => {
    const userId = req.user.id;

    // Use findOneAndUpdate to do the search
    Cart.findOneAndUpdate(
        { userId: userId },
        { $set: { cartItems: [], totalPrice: 0 } },
        { new: true }
    )
    .then(cart => {
        if (!cart) {
            return res.status(404).send({ message: "Cart not found." });
        }

        return res.status(200).send({
            message: "Cart cleared successfully",
            updatedCart: cart
        });
    })
    .catch(err => errorHandler(err, req, res));
};