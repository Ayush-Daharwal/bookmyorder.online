import express from 'express';
import {
  getAuthConfig,
  requestOtp,
  verifyOtp,
  requestEmailLoginOtp,
  verifyEmailLoginOtp,
  adminLogin,
  googleLogin,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  requestEmailOtp,
  verifyEmailOtp,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/config', getAuthConfig);
router.post('/request-otp', requestOtp);
router.post('/verify-otp', verifyOtp);
router.post('/request-email-login-otp', requestEmailLoginOtp);
router.post('/verify-email-login-otp', verifyEmailLoginOtp);
router.post('/admin-login', adminLogin);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/request-email-otp', protect, requestEmailOtp);
router.post('/verify-email-otp', protect, verifyEmailOtp);

export default router;
