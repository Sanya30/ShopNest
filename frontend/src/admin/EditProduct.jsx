
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/admin.css';

const EditProduct = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const { id } = useParams();

    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: ''
    });

    const [image, setImage] = useState(null);
    const [currentImage, setCurrentImage] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/products/${id}`);
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || 'Product not found');
                }

                const product = data.product || data;

                setForm({
                    name: product.name || '',
                    description: product.description || '',
                    price: product.price ?? '',
                    category: product.category || '',
                    stock: product.stock ?? ''
                });

                setCurrentImage(product.imageUrl || '');

            } catch (error) {
                console.error(error);
                alert(error.message);
                navigate('/admin/products');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id, user, navigate]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value);
            });

            if (image) {
                formData.append('image', image);
            }

            const res = await fetch(`/api/products/${id}`, {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${user.token}`
                },
                body: formData
            });

            const data = await res.json();

            if (res.ok) {
                alert('Product updated successfully!');
                navigate('/admin/products');
            } else {
                alert(data.message || 'Unable to update product');
            }

        } catch (error) {
            console.error(error);
            alert('Something went wrong.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="admin-loading">
                Loading product...
            </div>
        );
    }

    return (
        <div className="admin-container">

            <div className="admin-header">
                <h2 className="admin-title">Edit Product</h2>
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
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label>Stock</label>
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

                    {currentImage && (
                        <div className="admin-form-group">
                            <label>Current Image</label>
                            <img
                                src={currentImage}
                                alt="Current product"
                                style={{
                                    width: '130px',
                                    height: '130px',
                                    objectFit: 'contain',
                                    background: '#fff',
                                    borderRadius: '8px'
                                }}
                            />
                        </div>
                    )}

                    <div className="admin-form-group">
                        <label>Replace Image (Optional)</label>
                        <input
                            className="admin-input"
                            type="file"
                            accept="image/*"
                            onChange={e => setImage(e.target.files[0])}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            className="admin-btn"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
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

export default EditProduct;
