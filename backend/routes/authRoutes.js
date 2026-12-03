
const express = require('express');
const router = express.Router();

const {
    registerUser,
    verifyOTP,
    loginUser,
    getUsers,
    forgotPassword,
    verifyResetOTP,
    resetPassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

router.post('/register', registerUser);
router.post('/verify-otp', verifyOTP);
router.post('/login', loginUser);

router.get('/user', protect, admin, getUsers);

router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOTP);
router.post('/reset-password', resetPassword);

module.exports = router;
