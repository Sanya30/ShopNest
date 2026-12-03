
import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import '../styles/auth.css';

const VerifyResetOTP = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email) {
            alert('Email not found. Please request a new OTP.');
            navigate('/forgot-password');
            return;
        }

        try {
            setLoading(true);

            const res = await fetch('/api/auth/verify-reset-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, otp })
            });

            const data = await res.json();

            if (res.ok) {
                alert(data.message || 'OTP verified successfully');

                navigate('/reset-password', {
                    state: { resetToken: data.resetToken }
                });
            } else {
                alert(data.message || 'Invalid OTP');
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
                <h2>Verify OTP</h2>

                <p>
                    Enter the six-digit OTP sent to your registered email.
                </p>

                <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    maxLength="6"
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
                    <Link to="/forgot-password">Request another OTP</Link>
                </p>
            </form>
        </div>
    );
};

export default VerifyResetOTP;
