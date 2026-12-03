
import React, { useEffect, useState } from 'react';
import { ProductCard } from '../components/productCard';
import '../styles/product.css';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Fetch products from backend
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch('/api/products');

                if (!res.ok) {
                    throw new Error('Unable to fetch products');
                }

                const data = await res.json();

                // Supports either an array or an object containing products
                const productList = Array.isArray(data)
                    ? data
                    : data.products || data.data || [];

                setProducts(productList);

            } catch (error) {
                console.error('Fetch products error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Filter products by name
    const filteredProducts = products.filter((product) =>
        product.name
            ?.toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="shop-container">

            {/* Page Heading */}
            <div className="shop-heading">
                <h2>Explore Products</h2>
                <p>
                    Discover products you'll love.
                </p>
            </div>

            {/* Search Bar */}
            <div className="shop-search-container">
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-bar"
                />
            </div>

            {/* Products */}
            {loading ? (
                <div className="shop-loading">
                    Loading products...
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="shop-empty">
                    <h3>No products found</h3>
                    <p>Try searching with a different product name.</p>
                </div>
            ) : (
                <>
                    <div className="shop-results">
                        Showing {filteredProducts.length}{' '}
                        {filteredProducts.length === 1
                            ? 'product'
                            : 'products'}
                    </div>

                    <div className="product-grid">
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}
                    </div>
                </>
            )}

        </div>
    );
};

export default Shop;
