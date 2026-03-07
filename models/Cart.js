const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the User model
        required: [true, 'User ID is required']
    },
    cartItems: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product', // Reference to the Product model
                required: [true, 'Product ID is required']
            },
            quantity: {
                type: Number,
                required: [true, 'Quantity is required'],
                min: [1, 'Quantity cannot be less than 1']
            },
            subtotal: {
                type: Number,
                required: [true, 'Subtotal is required']
            }
        }
    ],
    totalPrice: {
        type: Number,
        required: [true, 'Total Price is required'],
        default: 0
    },
    orderedOn: {
        type: Date,
        default: Date.now // Defaults to current timestamp
    }
});

module.exports = mongoose.model('Cart', cartSchema);