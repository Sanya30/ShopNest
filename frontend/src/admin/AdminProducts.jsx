
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AdminProducts = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchProducts = async () => {
        try {
            setLoading(true);

            const res = await fetch('/api/products');
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Unable to fetch products');
            }

            setProducts(
                Array.isArray(data)
                    ? data
                    : data.products || data.data || []
            );
        } catch (error) {
            console.error('Fetch products error:', error);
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

        fetchProducts();
    }, [user, navigate]);

    const deleteProduct = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this product?'
        );

        if (!confirmDelete) return;

        try {
            const res = await fetch(`/api/products/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            });

            const data = await res.json();

            if (res.ok) {
                alert('Product deleted successfully!');
                setProducts(prev =>
                    prev.filter(product => product._id !== id)
                );
            } else {
                alert(data.message || 'Unable to delete product');
            }
        } catch (error) {
            console.error('Delete product error:', error);
            alert('Something went wrong.');
        }
    };

    const filteredProducts = products.filter(product =>
        `${product.name} ${product.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="admin-container">

            <div className="admin-header">
                <div>
                    <h2 className="admin-title">Manage Products</h2>
                    <p className="admin-subtitle">
                        View and manage your ShopNest inventory.
                    </p>
                </div>

                <button
                    className="admin-btn"
                    onClick={() => navigate('/admin/add-product')}
                >
                    + Add Product
                </button>
            </div>

            <div className="admin-section">

                <input
                    className="admin-input admin-search"
                    type="text"
                    placeholder="Search products by name or category..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                {loading ? (
                    <div className="admin-loading">
                        Loading products...
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="admin-empty">
                        No products found.
                    </div>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map(product => (
                                    <tr key={product._id}>
                                        <td>
                                            <img
                                                src={product.imageUrl}
                                                alt={product.name}
                                                className="admin-product-image"
                                            />
                                        </td>

                                        <td>{product.name}</td>
                                        <td>{product.category}</td>
                                        <td>₹{Number(product.price).toFixed(2)}</td>

                                        <td>
                                            {product.stock <= 5 ? (
                                                <span style={{ color: '#ef4444' }}>
                                                    {product.stock} (Low)
                                                </span>
                                            ) : (
                                                product.stock
                                            )}
                                        </td>

                                        <td>
                                            <div style={{
                                                display: 'flex',
                                                gap: '8px',
                                                flexWrap: 'wrap'
                                            }}>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={() =>
                                                        navigate(`/admin/edit-product/${product._id}`)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="admin-btn admin-btn-danger"
                                                    onClick={() =>
                                                        deleteProduct(product._id)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </div>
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

export default AdminProducts;
