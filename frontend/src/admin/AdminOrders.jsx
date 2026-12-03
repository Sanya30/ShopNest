
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AdminOrders = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders', {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Unable to fetch orders');
            }

            setOrders(
                Array.isArray(data)
                    ? data
                    : data.orders || data.data || []
            );

        } catch (error) {
            console.error(error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        fetchOrders();
    }, [user, navigate]);

    const updateStatus = async (orderId, status) => {
        try {
            const res = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify({ status })
            });

            const data = await res.json();

            if (res.ok) {
                alert('Order status updated!');
                fetchOrders();
            } else {
                alert(data.message || 'Unable to update status');
            }

        } catch (error) {
            console.error(error);
            alert('Something went wrong.');
        }
    };

    return (
        <div className="admin-container">

            <div className="admin-header">
                <div>
                    <h2 className="admin-title">Manage Orders</h2>
                    <p className="admin-subtitle">
                        View customer orders and manage deliveries.
                    </p>
                </div>
            </div>

            <div className="admin-section">

                {loading ? (
                    <div className="admin-loading">Loading orders...</div>
                ) : orders.length === 0 ? (
                    <div className="admin-empty">No orders found.</div>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Update Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {orders.map(order => (
                                    <tr key={order._id}>
                                        <td>{order._id.slice(-8).toUpperCase()}</td>

                                        <td>
                                            {order.user?.name ||
                                                order.address?.fullName ||
                                                'Customer'}
                                            <br />
                                            <small>
                                                {order.user?.email || ''}
                                            </small>
                                        </td>

                                        <td>
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString()
                                                : '—'}
                                        </td>

                                        <td>
                                            ₹{Number(order.totalAmount || 0).toFixed(2)}
                                        </td>

                                        <td>
                                            <span className={`admin-status status-${order.status}`}>
                                                {order.status}
                                            </span>
                                        </td>

                                        <td>
                                            <select
                                                className="admin-select"
                                                value={order.status}
                                                onChange={e =>
                                                    updateStatus(order._id, e.target.value)
                                                }
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminOrders;
