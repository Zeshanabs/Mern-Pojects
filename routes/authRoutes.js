import express from 'express';
import {
  sendOtp,
  signup,
  login,
  getProfile,
  updateProfile,
  getAllUsers,
} from '../controllers/authController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public auth endpoints
router.post('/send-otp', sendOtp);
router.post('/signup', signup);
router.post('/login', login);

// Private profile endpoints (requires active token)
router.route('/profile')
  .get(protect, getProfile)
  .put(protect, updateProfile);

// Admin-only endpoints
router.route('/users')
  .get(protect, adminOnly, getAllUsers);

export default router;
