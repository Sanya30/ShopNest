
import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import '../styles/auth.css';

const ResetPassword = () => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    const resetToken = location.state?.resetToken;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!resetToken) {
            alert('Your password reset session has expired. Please start again.');
            navigate('/forgot-password');
            return;
        }

        if (newPassword.length < 8) {
            alert('Password must contain at least 8 characters.');
            return;
        }

        if (newPassword !== confirmPassword) {
            alert('Passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    resetToken,
                    newPassword
                })
            });

            const data = await res.json();

            if (res.ok) {
                alert(data.message || 'Password reset successfully!');
                navigate('/login');
            } else {
                alert(data.message || 'Unable to reset password');
            }
        } catch (error) {
            console.error('Password reset error:', error);
            alert('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form onSubmit={handleSubmit} className="auth-form">
                <h2>Reset Password</h2>

                <p>Enter your new password below.</p>

                <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength="8"
                />

                <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength="8"
                />

                <button
                    type="submit"
                    className="btn"
                    disabled={loading}
                >
                    {loading ? 'Resetting...' : 'Reset Password'}
                </button>

                <p>
                    <Link to="/login">Back to Login</Link>
                </p>
            </form>
        </div>
    );
};

export default ResetPassword;
