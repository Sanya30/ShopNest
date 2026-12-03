
const Razorpay = require('razorpay');
const crypto = require('crypto');

const Product = require('../model/product.js');
const Payment = require('../model/Payment');

// Create Razorpay instance
const getRazorpayInstance = () => {
    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

// Create Razorpay order
const CreatedOrder = async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Cart is empty or invalid'
            });
        }

        // Combine duplicate product IDs
        const quantities = new Map();

        for (const item of items) {
            if (
                !item.productid ||
                !Number.isInteger(item.qty) ||
                item.qty < 1
            ) {
                return res.status(400).json({
                    message: 'Invalid cart item'
                });
            }

            const id = item.productid;
            quantities.set(id, (quantities.get(id) || 0) + item.qty);
        }

        let totalAmount = 0;
        const validatedItems = [];

        // Fetch actual product prices from MongoDB
        for (const [productId, qty] of quantities) {
            if (!/^[0-9a-fA-F]{24}$/.test(productId)) {
                return res.status(400).json({
                    message: 'Invalid product ID'
                });
            }

            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            if (product.stock < qty) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.name}`
                });
            }

            totalAmount += product.price * qty;

            validatedItems.push({
                productid: product._id,
                qty,
                price: product.price
            });
        }

        const amountInPaise = Math.round(totalAmount * 100);

        if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
            return res.status(400).json({
                message: 'Invalid payment amount'
            });
        }

        // Create Razorpay order
        const instance = getRazorpayInstance();

        const razorpayOrder = await instance.orders.create({
            amount: amountInPaise,
            currency: 'INR',
            receipt: crypto.randomBytes(10).toString('hex')
        });

        // Save payment details in MongoDB
        await Payment.create({
            user: req.user._id,
            razorpayOrderId: razorpayOrder.id,
            items: validatedItems,
            amount: amountInPaise,
            status: 'created'
        });

        return res.status(201).json({
            id: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error('Create payment order error:', error);

        return res.status(500).json({
            message: 'Unable to create payment order'
        });
    }
};

// Verify Razorpay payment
const VerifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                message: 'Missing payment details'
            });
        }

        // Find payment belonging to logged-in user
        const paymentRecord = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            user: req.user._id
        });

        if (!paymentRecord) {
            return res.status(404).json({
                message: 'Payment order not found'
            });
        }

        // Handle repeated verification of the same payment
        if (paymentRecord.status === 'verified') {
            if (paymentRecord.paymentId === razorpay_payment_id) {
                return res.status(200).json({
                    message: 'Payment already verified'
                });
            }

            return res.status(400).json({
                message: 'Payment order has already been verified'
            });
        }

        if (paymentRecord.status !== 'created') {
            return res.status(400).json({
                message: 'Invalid payment status'
            });
        }

        // Generate expected signature
        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(
                razorpay_order_id + '|' + razorpay_payment_id
            )
            .digest('hex');

        // Compare signatures safely
        const generatedBuffer = Buffer.from(generatedSignature, 'hex');
        const receivedBuffer = Buffer.from(razorpay_signature, 'hex');

        if (
            generatedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(
                generatedBuffer,
                receivedBuffer
            )
        ) {
            return res.status(400).json({
                message: 'Payment signature verification failed'
            });
        }

        // Fetch actual payment details from Razorpay
        const instance = getRazorpayInstance();

        const payment = await instance.payments.fetch(
            razorpay_payment_id
        );

        // Check Razorpay order ID
        if (payment.order_id !== razorpay_order_id) {
            return res.status(400).json({
                message: 'Payment does not belong to this order'
            });
        }

        // Check payment status
        if (payment.status !== 'captured') {
            return res.status(400).json({
                message: 'Payment has not been captured'
            });
        }

        // Check exact amount
        if (payment.amount !== paymentRecord.amount) {
            return res.status(400).json({
                message: 'Payment amount does not match'
            });
        }

        // Check currency
        if (payment.currency !== 'INR') {
            return res.status(400).json({
                message: 'Invalid payment currency'
            });
        }

        // Mark payment as verified
        paymentRecord.paymentId = razorpay_payment_id;
        paymentRecord.status = 'verified';

        await paymentRecord.save();

        return res.status(200).json({
            message: 'Payment verified successfully',
            paymentId: payment.payment_id || payment.id,
            razorpayOrderId: payment.order_id,
            amount: payment.amount,
            currency: payment.currency
        });

    } catch (error) {
        console.error('Payment verification error:', error);

        return res.status(500).json({
            message: 'Payment verification failed'
        });
    }
};

module.exports = {
    CreatedOrder,
    VerifyPayment
};
