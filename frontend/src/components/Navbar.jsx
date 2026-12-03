
import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/navbar.css';
import { AuthContext } from '../context/AuthContext';
import { useSelector } from 'react-redux';

export const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const cartItems = useSelector((state) => state.cart.cartItems);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/logout');
    };

    return (
        <nav className="Navbar">

            {/* Brand */}
            <div className="navbar-brand">
          <Link to="/">
          <img
            src="/logo.png"
            alt="ShopNest"
            className="navbar-logo"
           />
          </Link>
           </div>

            {/* Navigation Links */}
            <ul className="navbar-links">

                <li>
                    <Link to="/shop">Shop</Link>
                </li>

                <li>
                    <Link to="/cart" className="cart-link">
                        Cart
                        <span className="cart-count">
                            {cartItems.length}
                        </span>
                    </Link>
                </li>

                {user ? (
                    <>
                        <li>
                            <Link to="/profile">
                                Hi, {user.name}
                            </Link>
                        </li>

                        {user.role === 'admin' && (
                            <li>
                                <Link to="/admin" className="admin-nav-link">
                                    Admin
                                </Link>
                            </li>
                        )}

                        <li>
                            <button
                                onClick={handleLogout}
                                className="btn-logout"
                            >
                                Logout
                            </button>
                        </li>
                    </>
                ) : (
                    <li>
                        <Link to="/login" className="login-nav-link">
                            Login
                        </Link>
                    </li>
                )}

            </ul>
        </nav>
    );
};
