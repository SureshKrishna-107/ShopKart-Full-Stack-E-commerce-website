import express from 'express';
import {
  authUser,
  registerUser,
  logoutUser,
  getUserProfile,
  forgotPassword,
  verifyOtp,
  resetPassword,
} from '../controllers/userController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/', registerUser);
router.post('/login', authUser);
router.post('/logout', logoutUser);
router.get('/profile', protect, getUserProfile);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);
// Legacy link-based reset (backward compat)
router.post('/reset-password/:token', resetPassword);

export default router;
