
import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 0,
        totalRevenue: 0,
        lowStock: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchStats = async () => {
            try {
                setLoading(true);

                const headers = {
                    Authorization: `Bearer ${user.token}`
                };

                // Fetch dashboard analytics
                const analyticsRes = await fetch('/api/analytics', {
                    headers
                });

                if (!analyticsRes.ok) {
                    throw new Error('Unable to fetch dashboard analytics');
                }

                const analytics = await analyticsRes.json();

                // Fetch products to calculate low stock
                const productsRes = await fetch('/api/products');

                if (!productsRes.ok) {
                    throw new Error('Unable to fetch products');
                }

                const productsData = await productsRes.json();

                const products = Array.isArray(productsData)
                    ? productsData
                    : productsData.products || productsData.data || [];

                const lowStock = products.filter(
                    product => Number(product.stock) <= 5
                ).length;

                setStats({
                    totalOrders: analytics.totalOrders ?? 0,
                    totalProducts: analytics.totalProducts ?? products.length,
                    totalUsers: analytics.totalUsers ?? 0,
                    totalRevenue: Number(analytics.totalRevenue ?? 0),
                    lowStock
                });

            } catch (error) {
                console.error('Dashboard error:', error);
                alert(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user, navigate]);

    const statCards = [
        {
            title: 'Total Orders',
            value: stats.totalOrders,
            icon: '📦'
        },
        {
            title: 'Total Products',
            value: stats.totalProducts,
            icon: '🛍️'
        },
        {
            title: 'Total Customers',
            value: stats.totalUsers,
            icon: '👥'
        },
        {
            title: 'Total Revenue',
            value: `₹${stats.totalRevenue.toLocaleString('en-IN', {
                maximumFractionDigits: 2
            })}`,
            icon: '💰'
        }
    ];

    const adminActions = [
        {
            title: 'Add Product',
            description: 'Add new products to your store.',
            icon: '➕',
            path: '/admin/add-product'
        },
        {
            title: 'Manage Products',
            description: 'Edit, delete and manage inventory.',
            icon: '🛍️',
            path: '/admin/products'
        },
        {
            title: 'Manage Orders',
            description: 'View orders and update delivery status.',
            icon: '🚚',
            path: '/admin/orders'
        },
        {
            title: 'Manage Customers',
            description: 'View your registered customers.',
            icon: '👥',
            path: '/admin/users'
        }
    ];

    if (loading) {
        return (
            <div className="admin-container">
                <div className="admin-loading">
                    Loading your dashboard...
                </div>
            </div>
        );
    }

    return (
        <div className="admin-container">

            {/* Header */}
            <div className="admin-header">
                <div>
                    <h1 className="admin-title">
                        Admin Dashboard
                    </h1>

                    <p className="admin-subtitle">
                        Welcome back, {user?.name || 'Admin'}!
                        Here's what's happening with ShopNest.
                    </p>
                </div>

                <button
                    className="admin-btn admin-btn-secondary"
                    onClick={() => navigate('/')}
                >
                    View Store
                </button>
            </div>

            {/* Statistics */}
            <h3 style={{
                color: '#ffffff',
                marginBottom: '15px'
            }}>
                Store Overview
            </h3>

            <div className="admin-stats-grid">
                {statCards.map((card, index) => (
                    <div className="admin-card" key={index}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <h4>{card.title}</h4>

                            <span style={{ fontSize: '25px' }}>
                                {card.icon}
                            </span>
                        </div>

                        <div className="stat-value">
                            {card.value}
                        </div>
                    </div>
                ))}
            </div>

            {/* Inventory alert */}
            <div className="admin-section">
                <h3>Inventory Alert</h3>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '15px'
                }}>
                    <div>
                        <p style={{ color: '#a1a1aa' }}>
                            Products with 5 or fewer units remaining
                        </p>

                        <h2 style={{
                            color: '#ef4444',
                            fontSize: '28px',
                            marginTop: '8px'
                        }}>
                            {stats.lowStock} Products
                        </h2>
                    </div>

                    <button
                        className="admin-btn"
                        onClick={() => navigate('/admin/products')}
                    >
                        Check Inventory
                    </button>
                </div>
            </div>

            {/* Administrative controls */}
            <div className="admin-section">
                <h3>Administrative Controls</h3>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '18px'
                }}>
                    {adminActions.map((action, index) => (
                        <div
                            key={index}
                            className="admin-card"
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px'
                            }}
                        >
                            <span style={{ fontSize: '28px' }}>
                                {action.icon}
                            </span>

                            <h3 style={{
                                color: '#ffffff',
                                margin: 0,
                                fontSize: '17px'
                            }}>
                                {action.title}
                            </h3>

                            <p style={{
                                color: '#a1a1aa',
                                fontSize: '13px',
                                flex: 1
                            }}>
                                {action.description}
                            </p>

                            <button
                                className="admin-btn"
                                onClick={() => navigate(action.path)}
                            >
                                Open
                            </button>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;
