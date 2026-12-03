
const express = require('express');
const router = express.Router();

const {
    CreatedOrder,
    VerifyPayment
} = require('../controllers/paymentController');

const { protect } = require('../middleware/authMiddleware');

// Create Razorpay order – logged-in users only
router.route('/order').post(protect, CreatedOrder);

// Verify Razorpay payment – logged-in users only
router.route('/verify').post(protect, VerifyPayment);

module.exports = router;
