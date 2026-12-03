
import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { clearCart } from '../redux/cartSlice';
import '../styles/checkout.css';

const Checkout = () => {
    const { user } = useContext(AuthContext);

    const cartItems = useSelector((state) => state.cart.cartItems);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [address, setAddress] = useState({
        fullName: '',
        street: '',
        city: '',
        postalCode: '',
        country: ''
    });

    const [loading, setLoading] = useState(false);

    const totalPrice = cartItems.reduce(
        (acc, item) => acc + item.price * item.qty,
        0
    );

    // Require login before checkout
    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: '/checkout' }}
            />
        );
    }

    // Check if cart is empty
    if (cartItems.length === 0) {
        return <Navigate to="/cart" replace />;
    }

    const handlePayment = async () => {
        try {
            setLoading(true);

            const token = user.token;

            // Step 1: Create Razorpay order
            // Send only product IDs and quantities.
            const orderRes = await fetch('/api/payment/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    items: cartItems.map((item) => ({
                        productid: item._id,
                        qty: item.qty
                    }))
                })
            });

            const orderData = await orderRes.json();

            if (!orderRes.ok) {
                alert(orderData.message || 'Unable to initialize payment');
                return;
            }

            // Step 2: Open Razorpay checkout
            const options = {
                key: orderData.key,
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'ShopNest',
                description: 'Order Payment',
                order_id: orderData.id,

                handler: async function (response) {
                    try {
                        // Step 3: Verify payment
                        const verifyRes = await fetch('/api/payment/verify', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                ...response,
                                address,
                                items: cartItems.map((item) => ({
                                    productid: item._id,
                                    qty: item.qty
                                }))
                            })
                        });

                        const verifyData = await verifyRes.json();

                        if (!verifyRes.ok) {
                            alert(
                                verifyData.message ||
                                'Payment verification failed'
                            );
                            return;
                        }

                        // Step 4: Save order
                        const saveOrderRes = await fetch('/api/orders', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                items: cartItems.map((item) => ({
                                    productid: item._id,
                                    qty: item.qty
                                })),
                                address,
                                paymentId: response.razorpay_payment_id
                            })
                        });

                        const saveOrderData = await saveOrderRes.json();

                        if (saveOrderRes.ok) {
                            dispatch(clearCart());
                            navigate('/ordersuccess');
                        } else {
                            alert(
                                saveOrderData.message ||
                                'Order creation failed'
                            );
                        }

                    } catch (error) {
                        console.error('Payment verification error:', error);
                        alert('Something went wrong while processing your order.');
                    }
                },

                prefill: {
                    name: address.fullName,
                    email: user.email
                },

                theme: {
                    color: '#f97316'
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on('payment.failed', function (response) {
                console.error('Payment failed:', response.error);
                alert('Payment failed. Please try again.');
            });

            razorpay.open();

        } catch (error) {
            console.error('Payment error:', error);
            alert('Unable to process payment.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!user || !user.token) {
            alert('Please login first.');
            navigate('/login');
            return;
        }

        handlePayment();
    };

    return (
        <div className="checkout-container">

            <h2>Checkout</h2>

            <div className="checkout-content">

                <form
                    onSubmit={handleSubmit}
                    className="shipping-form"
                >

                    <h3>Shipping Address</h3>

                    <input
                        type="text"
                        placeholder="Full Name"
                        required
                        value={address.fullName}
                        onChange={(e) =>
                            setAddress({
                                ...address,
                                fullName: e.target.value
                            })
                        }
                    />

                    <input
                        type="text"
                        placeholder="Street"
                        required
                        value={address.street}
                        onChange={(e) =>
                            setAddress({
                                ...address,
                                street: e.target.value
                            })
                        }
                    />

                    <input
                        type="text"
                        placeholder="City"
                        required
                        value={address.city}
                        onChange={(e) =>
                            setAddress({
                                ...address,
                                city: e.target.value
                            })
                        }
                    />

                    <input
                        type="text"
                        placeholder="Postal Code"
                        required
                        value={address.postalCode}
                        onChange={(e) =>
                            setAddress({
                                ...address,
                                postalCode: e.target.value
                            })
                        }
                    />

                    <input
                        type="text"
                        placeholder="Country"
                        required
                        value={address.country}
                        onChange={(e) =>
                            setAddress({
                                ...address,
                                country: e.target.value
                            })
                        }
                    />

                    <div className="checkout-summary">

                        <h4>
                            Estimated Total: ₹{totalPrice.toFixed(2)}
                        </h4>

                        <button
                            type="submit"
                            className="btn"
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Pay Now'}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default Checkout;
