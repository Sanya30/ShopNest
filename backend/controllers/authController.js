
const User = require('../model/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// Generate normal login JWT
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
};

// ===============================
// REGISTER USER
// ===============================
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({
                message: 'Please provide name, email and a password of at least 8 characters'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = crypto.randomInt(100000, 1000000).toString();
        const hashedOTP = await bcrypt.hash(otp, 10);

        const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            verified: false,
            otp: hashedOTP,
            otpExpires
        });

        const message = `Welcome to ShopNest ${name}!

Your OTP for email verification is: ${otp}

This OTP expires in 5 minutes.`;

        try {
            await sendEmail(
                email,
                'ShopNest - Email Verification OTP',
                message
            );
        } catch (emailError) {
            await User.findByIdAndDelete(user._id);
            throw emailError;
        }

        return res.status(201).json({
            message: 'Registration successful. Please check your email for the OTP.',
            email: user.email
        });

    } catch (error) {
        console.error('Register error:', error);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// ===============================
// VERIFY REGISTRATION OTP
// ===============================
const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.verified === true) {
            return res.status(400).json({
                message: 'Email is already verified'
            });
        }

        if (!user.otp || !user.otpExpires || user.otpExpires < new Date()) {
            return res.status(400).json({
                message: 'OTP has expired. Please register again or request a new OTP.'
            });
        }

        const isOTPValid = await bcrypt.compare(otp, user.otp);

        if (!isOTPValid) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        user.verified = true;
        user.otp = undefined;
        user.otpExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: 'Email verified successfully',
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        console.error('OTP verification error:', error);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// ===============================
// LOGIN USER
// ===============================
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && await bcrypt.compare(password, user.password)) {

            if (user.verified === false) {
                return res.status(403).json({
                    message: 'Please verify your email before logging in.'
                });
            }

            return res.status(200).json({
                ok: true,
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });

        } else {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

// ===============================
// FORGOT PASSWORD - SEND OTP
// ===============================
const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        if (!email) {
            return res.status(400).json({
                message: 'Please enter your email'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Generic response prevents revealing whether an account exists
        const genericMessage =
            'If an account exists with this email, a password reset OTP will be sent.';

        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        user.resetPasswordOTP = await bcrypt.hash(otp, 10);
        user.resetPasswordOTPExpires = new Date(
            Date.now() + 5 * 60 * 1000
        );
        user.resetPasswordVerified = false;

        await user.save();

        const message = `Hello ${user.name},

Your ShopNest password reset OTP is: ${otp}

This OTP expires in 5 minutes.

If you did not request a password reset, please ignore this email.`;

        try {
            await sendEmail(
                user.email,
                'ShopNest - Password Reset OTP',
                message
            );
        } catch (emailError) {
            user.resetPasswordOTP = undefined;
            user.resetPasswordOTPExpires = undefined;
            user.resetPasswordVerified = false;
            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        console.error('Forgot password error:', error);

        return res.status(500).json({
            message: 'Unable to process password reset request'
        });
    }
};

// ===============================
// VERIFY PASSWORD RESET OTP
// ===============================
const verifyResetOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || !user.resetPasswordOTP) {
            return res.status(400).json({
                message: 'Invalid or expired OTP'
            });
        }

        if (
            !user.resetPasswordOTPExpires ||
            user.resetPasswordOTPExpires < new Date()
        ) {
            return res.status(400).json({
                message: 'OTP has expired. Please request a new one.'
            });
        }

        const isValid = await bcrypt.compare(
            otp,
            user.resetPasswordOTP
        );

        if (!isValid) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        user.resetPasswordVerified = true;
        await user.save();

        // Short-lived token specifically for password reset
        const resetToken = jwt.sign(
            {
                id: user._id,
                purpose: 'password-reset'
            },
            process.env.JWT_SECRET,
            { expiresIn: '10m' }
        );

        return res.status(200).json({
            message: 'OTP verified successfully',
            resetToken
        });

    } catch (error) {
        console.error('Reset OTP verification error:', error);

        return res.status(500).json({
            message: 'Unable to verify OTP'
        });
    }
};

// ===============================
// RESET PASSWORD
// ===============================
const resetPassword = async (req, res) => {
    const { resetToken, newPassword } = req.body;

    try {
        if (!resetToken || !newPassword) {
            return res.status(400).json({
                message: 'Reset token and new password are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(
                resetToken,
                process.env.JWT_SECRET
            );
        } catch (tokenError) {
            return res.status(401).json({
                message: 'Invalid or expired reset token. Please verify OTP again.'
            });
        }

        if (decoded.purpose !== 'password-reset') {
            return res.status(401).json({
                message: 'Invalid reset token'
            });
        }

        const user = await User.findById(decoded.id);

        if (!user || user.resetPasswordVerified !== true) {
            return res.status(400).json({
                message: 'Password reset is not authorized. Please verify OTP again.'
            });
        }

        if (
            !user.resetPasswordOTP ||
            !user.resetPasswordOTPExpires ||
            user.resetPasswordOTPExpires < new Date()
        ) {
            return res.status(400).json({
                message: 'Password reset session has expired. Please request a new OTP.'
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        // Clear reset information so the token cannot be reused
        user.resetPasswordOTP = undefined;
        user.resetPasswordOTPExpires = undefined;
        user.resetPasswordVerified = false;

        await user.save();

        return res.status(200).json({
            message: 'Password reset successfully. Please login with your new password.'
        });

    } catch (error) {
        console.error('Reset password error:', error);

        return res.status(500).json({
            message: 'Unable to reset password'
        });
    }
};

// ===============================
// GET USERS
// ===============================
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);

    } catch (error) {
        console.error('Get users error:', error);

        res.status(500).json({
            message: 'Cannot get the users'
        });
    }
};

module.exports = {
    registerUser,
    verifyOTP,
    loginUser,
    getUsers,
    forgotPassword,
    verifyResetOTP,
    resetPassword
};
