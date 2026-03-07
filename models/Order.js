const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true
    },

    productsOrdered: [
        {
            productId: {
                type: String,
                required: true
            },
            productName: {
                type: String
            },
            price: {
                type: Number
            },
            quantity: {
                type: Number,
                required: true
            },
            subtotal: {
                type: Number,
                required: true
            }
        }
    ],

    totalPrice: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        default: "Pending"
    },

    orderedOn: {
        type: Date,
        default: new Date()
    }

});

module.exports = mongoose.model("Order", orderSchema);