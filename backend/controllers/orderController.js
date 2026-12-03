
const Orders = require('../model/order.js');
const Product = require('../model/Product.js');
const Payment = require('../model/Payment.js');
const sendEmail = require('../utils/sendEmail.js');

// Create a new order
const CreateOrder = async (req, res) => {
    const stockUpdates = [];
    let paymentClaimed = false;

    try {
        const { items, address, paymentId } = req.body;

        // 1. Validate order data
        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            !address ||
            !paymentId
        ) {
            return res.status(400).json({
                message: 'Invalid order data'
            });
        }

        // 2. Validate shipping address
        const requiredFields = [
            'fullName',
            'street',
            'city',
            'postalCode',
            'country'
        ];

        const validAddress = requiredFields.every(
            field =>
                typeof address[field] === 'string' &&
                address[field].trim() !== ''
        );

        if (!validAddress) {
            return res.status(400).json({
                message: 'Please provide a valid shipping address'
            });
        }

        // 3. Normalize incoming cart items
        const quantities = new Map();

        for (const item of items) {
            const productId = item.productid || item._id;

            if (
                !productId ||
                !/^[0-9a-fA-F]{24}$/.test(String(productId)) ||
                !Number.isInteger(item.qty) ||
                item.qty < 1
            ) {
                return res.status(400).json({
                    message: 'Invalid cart item'
                });
            }

            const id = String(productId);

            quantities.set(
                id,
                (quantities.get(id) || 0) + item.qty
            );
        }

        const requestedItems = Array.from(
            quantities,
            ([productid, qty]) => ({ productid, qty })
        ).sort((a, b) => a.productid.localeCompare(b.productid));

        // 4. Find verified payment belonging to this user
        const paymentRecord = await Payment.findOne({
            user: req.user._id,
            paymentId,
            status: 'verified'
        });

        if (!paymentRecord) {
            return res.status(400).json({
                message: 'No valid verified payment found'
            });
        }

        // 5. Check that cart matches the paid cart
        const paidItems = paymentRecord.items.map(item => ({
            productid: item.productid.toString(),
            qty: item.qty
        })).sort((a, b) => a.productid.localeCompare(b.productid));

        const sameCart =
            JSON.stringify(requestedItems) === JSON.stringify(paidItems);

        if (!sameCart) {
            return res.status(400).json({
                message: 'Cart does not match the verified payment'
            });
        }

        // 6. Atomically claim payment to prevent reuse
        const claimedPayment = await Payment.findOneAndUpdate(
            {
                _id: paymentRecord._id,
                user: req.user._id,
                status: 'verified',
                paymentId
            },
            {
                $set: { status: 'used' }
            },
            { new: true }
        );

        if (!claimedPayment) {
            return res.status(400).json({
                message: 'Payment has already been used'
            });
        }

        paymentClaimed = true;

        // 7. Use prices saved when Razorpay order was created
        const orderItems = paymentRecord.items.map(item => ({
            productid: item.productid,
            qty: item.qty,
            price: item.price
        }));

        // 8. Reduce stock safely
        for (const item of orderItems) {
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: item.productid,
                    stock: { $gte: item.qty }
                },
                {
                    $inc: { stock: -item.qty }
                },
                { new: true }
            );

            if (!updatedProduct) {
                throw new Error(
                    'Insufficient stock for product ' + item.productid
                );
            }

            stockUpdates.push(item);
        }

        // 9. Convert paise into rupees
        const totalAmount = paymentRecord.amount / 100;

        // 10. Create order
        const order = new Orders({
            user: req.user._id,
            items: orderItems,
            totalAmount,
            address,
            paymentId
        });

        await order.save();

        // 11. Send confirmation email
        const message = `Dear ${req.user.name},

Thank you for your order!

Order ID: ${order._id}
Total Amount: ₹${totalAmount.toFixed(2)}

Shipping Address:
${address.fullName}
${address.street}
${address.city}
${address.postalCode}
${address.country}

We will notify you once your order is shipped.

Best regards,
ShopNest Team`;

        try {
            await sendEmail(
                req.user.email,
                'ShopNest - Order Confirmation',
                message
            );
        } catch (emailError) {
            console.error('Order email failed:', emailError);
        }

        return res.status(201).json({
            message: 'Order has been confirmed',
            order
        });

    } catch (error) {
        console.error('Order creation failed:', error);

        // Restore stock if order creation fails
        for (const item of stockUpdates) {
            try {
                await Product.findByIdAndUpdate(
                    item.productid,
                    { $inc: { stock: item.qty } }
                );
            } catch (rollbackError) {
                console.error('Stock rollback failed:', rollbackError);
            }
        }

        // Allow payment to be retried if order creation failed
        if (paymentClaimed) {
            try {
                await Payment.findOneAndUpdate(
                    {
                        user: req.user._id,
                        paymentId,
                        status: 'used'
                    },
                    {
                        $set: { status: 'verified' }
                    }
                );
            } catch (rollbackError) {
                console.error('Payment rollback failed:', rollbackError);
            }
        }

        return res.status(500).json({
            message: 'Order creation failed'
        });
    }
};

// Get logged-in user's orders
const myOrders = async (req, res) => {
    try {
        const orders = await Orders.find({
            user: req.user._id
        }).populate('items.productid', 'name price imageUrl');

        return res.status(200).json(orders);

    } catch (error) {
        console.error('Fetching user orders failed:', error);

        return res.status(500).json({
            message: 'Error fetching orders'
        });
    }
};

// Get all orders (Admin)
const getOrders = async (req, res) => {
    try {
        const orders = await Orders.find({})
            .populate('user', 'name email')
            .populate('items.productid', 'name price imageUrl');

        return res.status(200).json(orders);

    } catch (error) {
        console.error('Fetching all orders failed:', error);

        return res.status(500).json({
            message: "ADMIN - Can't get orders"
        });
    }
};

// Update order status (Admin)
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            'pending',
            'shipped',
            'delivered'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        const order = await Orders.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        order.status = status;
        await order.save();

        return res.status(200).json({
            message: 'Order status updated',
            order
        });

    } catch (error) {
        console.error('Order status update failed:', error);

        return res.status(500).json({
            message: 'Order status update failed'
        });
    }
};

module.exports = {
    CreateOrder,
    myOrders,
    getOrders,
    updateOrderStatus
};
