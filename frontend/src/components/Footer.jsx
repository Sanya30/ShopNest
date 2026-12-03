
import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/footer.css';

export const Footer = () => {
    return (
        <footer className="shop-footer">

            <div className="footer-container">

                {/* Brand */}
                <div className="footer-brand">
                    <h2>Shop<span>Nest</span></h2>

                    <p>
                        Your one-stop destination for quality products
                        and an exceptional shopping experience.
                    </p>
                </div>

                {/* Quick Links */}
                <div className="footer-links">
                    <h3>Quick Links</h3>

                    <Link to="/">Home</Link>
                    <Link to="/about">About Us</Link>
                    <Link to="/return">Return Policy</Link>
                    <Link to="/disclaimer">Disclaimer</Link>
                </div>

                {/* Customer Support */}
                <div className="footer-links">
                    <h3>Customer Support</h3>

                    <Link to="/profile">My Account</Link>
                    <Link to="/orders">My Orders</Link>
                    <Link to="/cart">Shopping Cart</Link>
                </div>

                {/* Contact */}
                <div className="footer-contact">
                    <h3>Stay Connected</h3>
                    <p>Thank you for shopping with ShopNest!</p>

                    <div className="footer-socials">
                        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                            Instagram
                        </a>
                        <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                            Facebook
                        </a>
                    </div>
                </div>

            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} ShopNest.
                    All rights reserved.
                </p>
                <p>Designed for a better shopping experience.</p>
            </div>

        </footer>
    );
};
