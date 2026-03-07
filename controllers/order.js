const Order = require("../models/Order");
const Cart = require("../models/Cart");

// CHECKOUT
module.exports.checkout = async (req, res) => {

    try {

        const cart = await Cart.findOne({ userId: req.user.id });

        if (!cart) {
            return res.status(404).send({
                message: "Cart not found"
            });
        }

        if (cart.cartItems.length === 0) {
            return res.status(400).send({
                message: "Cart is empty"
            });
        }

        const newOrder = new Order({
            userId: req.user.id,
            productsOrdered: cart.cartItems,
            totalPrice: cart.totalPrice
        });

        await newOrder.save();

        res.status(201).send({
            message: "Ordered Successfully"
        });

    } catch (err) {

        res.status(500).send({
            message: "Error creating order",
            error: err.message
        });

    }

};


// GET USER ORDERS
module.exports.getMyOrders = async (req, res) => {

    try {

        const orders = await Order.find({ userId: req.user.id });

        if (!orders.length) {
            return res.status(404).send({
                message: "No orders found"
            });
        }

        res.status(200).send({
            orders: orders
        });

    } catch (err) {

        res.status(500).send({
            message: "Error retrieving orders",
            error: err.message
        });

    }

};


// GET ALL ORDERS (ADMIN)
module.exports.getAllOrders = async (req, res) => {

    try {

        const orders = await Order.find();

        res.status(200).send({
            orders: orders
        });

    } catch (err) {

        res.status(500).send({
            message: "Error retrieving all orders",
            error: err.message
        });

    }

};