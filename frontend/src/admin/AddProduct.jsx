
import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AddProduct = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: ''
    });

    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            alert('Please select a product image.');
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value);
            });

            formData.append('image', image);

            const res = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${user.token}`
                },
                body: formData
            });

            const data = await res.json();

            if (res.ok) {
                alert('Product added successfully!');
                navigate('/admin/products');
            } else {
                alert(data.message || 'Unable to add product');
            }

        } catch (error) {
            console.error('Add product error:', error);
            alert('Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-container">

            <div className="admin-header">
                <div>
                    <h2 className="admin-title">Add New Product</h2>
                    <p className="admin-subtitle">
                        Add a new item to your ShopNest store.
                    </p>
                </div>
            </div>

            <div className="admin-section">
                <form className="admin-form" onSubmit={handleSubmit}>

                    <div className="admin-form-group">
                        <label>Product Name</label>
                        <input
                            className="admin-input"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Description</label>
                        <textarea
                            className="admin-textarea"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Price (₹)</label>
                        <input
                            className="admin-input"
                            type="number"
                            name="price"
                            min="0.01"
                            step="0.01"
                            value={form.price}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Category</label>
                        <input
                            className="admin-input"
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            placeholder="e.g. Electronics"
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Available Stock</label>
                        <input
                            className="admin-input"
                            type="number"
                            name="stock"
                            min="0"
                            value={form.stock}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Product Image</label>
                        <input
                            className="admin-input"
                            type="file"
                            accept="image/*"
                            onChange={e => setImage(e.target.files[0])}
                            required
                        />
                    </div>

                    {image && (
                        <p className="admin-subtitle">
                            Selected image: {image.name}
                        </p>
                    )}

                    <div style={{
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap'
                    }}>
                        <button
                            className="admin-btn"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Adding Product...' : 'Add Product'}
                        </button>

                        <button
                            type="button"
                            className="admin-btn admin-btn-secondary"
                            onClick={() => navigate('/admin/products')}
                        >
                            Cancel
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AddProduct;
