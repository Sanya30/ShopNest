
import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';
import '../styles/auth.css';

const VerifyOTP = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const email = location.state?.email;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email) {
            alert('Email not found. Please register again.');
            navigate('/register');
            return;
        }

        try {
            setLoading(true);

            const res = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, otp })
            });

            const data = await res.json();

            if (res.ok) {
                // Save verified user's authentication data
                login(data);

                alert('Email verified successfully!');
                navigate('/');
            } else {
                alert(data.message || 'OTP verification failed');
            }

        } catch (error) {
            console.error('OTP verification error:', error);
            alert('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form onSubmit={handleSubmit} className="auth-form">
                <h2>Verify Your Email</h2>

                <p>Please enter the OTP sent to:</p>
                <p><strong>{email}</strong></p>

                <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    maxLength="6"
                    pattern="[0-9]{6}"
                    required
                />

                <button
                    type="submit"
                    className="btn"
                    disabled={loading || otp.length !== 6}
                >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                </button>

                <p>
                    Already verified? <Link to="/login">Login</Link>
                </p>
            </form>
        </div>
    );
};

export default VerifyOTP;
