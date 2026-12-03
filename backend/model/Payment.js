
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users',
        required: true
    },
    razorpayOrderId: {
        type: String,
        required: true,
        unique: true
    },
    items: [
        {
            productid: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            qty: {
                type: Number,
                required: true
            },
            price: {
                type: Number,
                required: true
            }
        }
    ],
    amount: {
        type: Number,
        required: true
    },
    paymentId: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['created', 'verified', 'used'],
        default: 'created'
    }
}, {
    timestamps: true
});

module.exports =
    mongoose.models.Payment || mongoose.model('Payment', paymentSchema);